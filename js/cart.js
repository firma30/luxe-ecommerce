"use strict";

/**
 * LUXE Shopping Cart
 * File: js/cart.js
 *
 * A small cart "store" backed by sessionStorage so it survives navigation
 * between pages (category.html -> shopping-cart.html) but clears itself
 * once the browser tab is closed — good enough for a prototype, without
 * pretending the data is permanent.
 *
 * Include this file on ANY page that shows a bag icon/badge, an
 * "Add to Cart" button, or the cart page itself. Everything here is
 * safe to call even if the current page has no cart UI at all.
 */

const LUXE_CART_STORAGE_KEY = "luxeCart";
const LUXE_FREE_SHIPPING_THRESHOLD = 500;
const LUXE_FLAT_SHIPPING = 15;
const LUXE_TAX_RATE = 0.08;

document.addEventListener("DOMContentLoaded", () => {
    luxeUpdateCartBadges();
    initializeCartPage();
    initializeToastHost();
});

/* =========================================================
   1. STORE (read/write + mutations)
   ========================================================= */

function luxeGetCart() {
    try {
        const raw = sessionStorage.getItem(LUXE_CART_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (error) {
        return [];
    }
}

function luxeSaveCart(cart) {
    try {
        sessionStorage.setItem(LUXE_CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
        // sessionStorage unavailable (e.g. private mode edge case) — fail silently,
        // the cart simply won't persist between page loads in that case.
    }

    luxeUpdateCartBadges(cart);
    renderCartPage(cart);
}

function luxeAddToCart(product, qty = 1) {
    const cart = luxeGetCart();
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ ...product, qty });
    }

    luxeSaveCart(cart);
    return cart;
}

function luxeRemoveFromCart(id) {
    const cart = luxeGetCart().filter((item) => item.id !== id);
    luxeSaveCart(cart);
    return cart;
}

function luxeSetQuantity(id, qty) {
    const cart = luxeGetCart();
    const item = cart.find((entry) => entry.id === id);

    if (!item) return cart;

    item.qty = Math.max(1, Math.min(99, qty));
    luxeSaveCart(cart);
    return cart;
}

function luxeClearCart() {
    luxeSaveCart([]);
}

/* =========================================================
   2. DERIVED VALUES
   ========================================================= */

function luxeCartCount(cart = luxeGetCart()) {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function luxeCartSubtotal(cart = luxeGetCart()) {
    return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
}

function luxeCartShipping(cart = luxeGetCart()) {
    if (cart.length === 0) return 0;
    return luxeCartSubtotal(cart) >= LUXE_FREE_SHIPPING_THRESHOLD ? 0 : LUXE_FLAT_SHIPPING;
}

function luxeCartTax(cart = luxeGetCart()) {
    return luxeCartSubtotal(cart) * LUXE_TAX_RATE;
}

function luxeCartTotal(cart = luxeGetCart()) {
    return luxeCartSubtotal(cart) + luxeCartShipping(cart) + luxeCartTax(cart);
}

function luxeFormatPrice(amount) {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/* =========================================================
   3. NAVBAR BADGE (runs on every page that includes cart.js)
   ========================================================= */

function luxeUpdateCartBadges(cart = luxeGetCart()) {
    const count = luxeCartCount(cart);

    // Desktop + mobile bag icon badges.
    document.querySelectorAll(".luxe-navbar-bag-link").forEach((link) => {
        const badge = link.querySelector(".luxe-navbar-badge");
        if (badge) badge.textContent = count;
        link.setAttribute("aria-label", `Shopping bag with ${count} ${count === 1 ? "item" : "items"}`);
    });

    // Mobile offcanvas "Shopping Bag" row.
    document.querySelectorAll('a[href="shopping-cart.html"] .luxe-mobile-menu-count').forEach((el) => {
        el.textContent = count;
    });
}

/* =========================================================
   4. TOAST NOTIFICATION
   ========================================================= */

function initializeToastHost() {
    if (document.getElementById("luxeToast")) return;

    const toast = document.createElement("div");
    toast.id = "luxeToast";
    toast.className = "luxe-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
}

let luxeToastTimeout = null;

function luxeShowToast(message) {
    const toast = document.getElementById("luxeToast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("is-visible");

    clearTimeout(luxeToastTimeout);
    luxeToastTimeout = setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2600);
}

/* =========================================================
   5. CART PAGE RENDERING (pages/shopping-cart.html only)
   ========================================================= */

function initializeCartPage() {
    const itemsContainer = document.getElementById("luxeCartItems");

    if (!itemsContainer) return; // Not on the cart page.

    itemsContainer.addEventListener("click", (event) => {
        const row = event.target.closest("[data-cart-item]");
        if (!row) return;

        const id = row.getAttribute("data-cart-item");

        if (event.target.closest("[data-qty-decrease]")) {
            const current = luxeGetCart().find((item) => item.id === id);
            if (current) luxeSetQuantity(id, current.qty - 1);
        } else if (event.target.closest("[data-qty-increase]")) {
            const current = luxeGetCart().find((item) => item.id === id);
            if (current) luxeSetQuantity(id, current.qty + 1);
        } else if (event.target.closest("[data-remove-item]")) {
            luxeRemoveFromCart(id);
        }
    });

    const clearButton = document.getElementById("luxeCartClear");
    if (clearButton) {
        clearButton.addEventListener("click", luxeClearCart);
    }

    const checkoutButton = document.getElementById("luxeCartCheckout");
    if (checkoutButton) {
        checkoutButton.addEventListener("click", () => {
            luxeShowToast("This is a prototype — checkout isn't wired up yet.");
        });
    }

    renderCartPage();
}

function renderCartItemRow(item) {
    return `
        <article class="luxe-cart-item" data-cart-item="${item.id}">
            <a class="luxe-cart-item-media" href="product-detail.html">
                <img src="${item.image}" alt="${item.name}">
            </a>

            <div class="luxe-cart-item-body">
                <p class="luxe-cart-item-brand">${item.brandLabel}</p>
                <h3 class="luxe-cart-item-name"><a href="product-detail.html">${item.name}</a></h3>
                <p class="luxe-cart-item-spec">${item.spec}</p>

                <div class="luxe-cart-item-controls">
                    <div class="luxe-qty-stepper" role="group" aria-label="Quantity for ${item.name}">
                        <button type="button" class="luxe-qty-btn" data-qty-decrease aria-label="Decrease quantity">
                            <i class="bi bi-dash" aria-hidden="true"></i>
                        </button>
                        <span class="luxe-qty-value">${item.qty}</span>
                        <button type="button" class="luxe-qty-btn" data-qty-increase aria-label="Increase quantity">
                            <i class="bi bi-plus" aria-hidden="true"></i>
                        </button>
                    </div>

                    <button type="button" class="luxe-cart-item-remove" data-remove-item
                        aria-label="Remove ${item.name} from bag">
                        <i class="bi bi-trash3" aria-hidden="true"></i>
                        <span>Remove</span>
                    </button>
                </div>
            </div>

            <div class="luxe-cart-item-price">
                <span class="luxe-cart-item-line-total">${luxeFormatPrice(item.price * item.qty)}</span>
                <span class="luxe-cart-item-unit-price">${luxeFormatPrice(item.price)} each</span>
            </div>
        </article>`;
}

function renderCartPage(cart = luxeGetCart()) {
    const itemsContainer = document.getElementById("luxeCartItems");

    if (!itemsContainer) return; // Not on the cart page.

    const emptyState = document.getElementById("luxeCartEmpty");
    const summary = document.getElementById("luxeCartSummary");
    const countLabel = document.getElementById("luxeCartItemCount");

    const isEmpty = cart.length === 0;

    itemsContainer.classList.toggle("d-none", isEmpty);
    if (emptyState) emptyState.classList.toggle("d-none", !isEmpty);
    if (summary) summary.classList.toggle("d-none", isEmpty);

    if (!isEmpty) {
        itemsContainer.innerHTML = cart.map(renderCartItemRow).join("");
    }

    if (countLabel) {
        const count = luxeCartCount(cart);
        countLabel.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    }

    const subtotalEl = document.getElementById("luxeCartSubtotal");
    const shippingEl = document.getElementById("luxeCartShipping");
    const taxEl = document.getElementById("luxeCartTax");
    const totalEl = document.getElementById("luxeCartTotal");

    if (subtotalEl) subtotalEl.textContent = luxeFormatPrice(luxeCartSubtotal(cart));
    if (shippingEl) {
        const shipping = luxeCartShipping(cart);
        shippingEl.textContent = shipping === 0 ? "Free" : luxeFormatPrice(shipping);
    }
    if (taxEl) taxEl.textContent = luxeFormatPrice(luxeCartTax(cart));
    if (totalEl) totalEl.textContent = luxeFormatPrice(luxeCartTotal(cart));
}