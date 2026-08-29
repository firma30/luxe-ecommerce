"use strict";

/**
 * LUXE Category Page — Product Catalog & Filtering
 * File: js/category.js
 *
 * Only runs on pages that contain #luxeProductGrid (pages/category.html).
 * Builds a 128-item product catalog client-side, renders it into the grid,
 * and wires the sidebar checkboxes/radios to a real filter + re-render flow.
 */

document.addEventListener("DOMContentLoaded", () => {
    initializeCategoryPage();
});

/* =========================================================
   1. CATALOG GENERATION
   ========================================================= */

/**
 * Builds `count` products for a category from small pools of
 * names/specs/prices/images so we don't hand-write 128 objects.
 * Pools are cycled with a Roman-numeral suffix once exhausted
 * (e.g. "Slate Pro", then "Slate Pro II" on the next lap).
 */
function buildCategoryProducts(config) {
    const romanSuffix = ["", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    const badgeCycle = [null, "New", null, "Popular", null, "Sale", null, null];
    const ratingCycle = [5, 4.8, 4.5, 4.2, 4, 3.8, 3.5, 3.2, 3];

    const products = [];

    for (let i = 0; i < config.count; i += 1) {
        const nameBase = config.namePool[i % config.namePool.length];
        const lap = Math.floor(i / config.namePool.length);
        const name = lap === 0 ? nameBase : `${nameBase} ${romanSuffix[lap] || lap + 1}`;

        const spec = config.specPool[i % config.specPool.length];
        const image = config.imagePool[i % config.imagePool.length];
        const basePrice = config.priceList[i % config.priceList.length];
        const price = basePrice + lap * 20;
        const brand = config.brandFor(i);

        products.push({
            id: `${config.category}-${i + 1}`,
            category: config.category,
            name: `${name}${config.nameSuffix ? ` ${config.nameSuffix}` : ""}`,
            brandSlug: brand.slug,
            brandLabel: brand.label,
            spec,
            price,
            image,
            badge: badgeCycle[i % badgeCycle.length],
            rating: ratingCycle[i % ratingCycle.length],
            inStock: i % 7 !== 6,
        });
    }

    return products;
}

const BRANDS = {
    mobile: { slug: "luxe-mobile", label: "LUXE Mobile" },
    audio: { slug: "luxe-audio", label: "LUXE Audio" },
    compute: { slug: "luxe-compute", label: "LUXE Compute" },
    home: { slug: "luxe-home", label: "LUXE Home" },
};

const CATEGORY_CONFIGS = [
    {
        category: "smartphones",
        count: 42,
        nameSuffix: "Smartphone",
        brandFor: () => BRANDS.mobile,
        namePool: [
            "Apex Pro", "Nova X", "Aria Lite", "Fold Edge", "Halo Mini", "Zenith Max",
            "Terra Rugged", "Prism S", "Comet Air", "Flux Neo", "Orbit Plus", "Vertex One",
            "Solis Edge", "Cove Mini",
        ],
        specPool: [
            "256GB · 5G · OLED", "128GB · 5G · AMOLED", "128GB · 4G · LCD", "512GB · 5G · Foldable",
            "128GB · 5G · Compact", "256GB · 5G · Triple Cam", "128GB · 5G · Rugged", "256GB · 5G · 120Hz",
            "128GB · 5G · Dual Cam", "256GB · 5G · ProMotion", "128GB · 4G · HD+", "512GB · 5G · Titanium",
            "256GB · 5G · Night Mode", "128GB · 5G · Ultra Slim",
        ],
        priceList: [1099, 899, 549, 1799, 699, 1249, 799, 949, 459, 1349, 599, 1599, 999, 749],
        imagePool: [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1616353071855-b6c4c62c0b0b?auto=format&fit=crop&w=900&q=85",
        ],
    },
    {
        category: "laptops",
        count: 27,
        nameSuffix: "",
        brandFor: () => BRANDS.compute,
        namePool: [
            "Slate Pro", "Aero Book", "Nimbus 14", "Forge X", "Quill Ultra", "Drift Book",
            "Vantage 16", "Crest Slim", "Atlas Pro", "Nimbus Air", "Ridge 15", "Summit X",
        ],
        specPool: [
            "13\" · 16GB · 512GB SSD", "14\" · 16GB · 1TB SSD", "15\" · 32GB · 1TB SSD",
            "16\" · 32GB · 2TB SSD", "13\" · 8GB · 256GB SSD", "14\" · 16GB · 512GB SSD",
            "15\" · 16GB · 512GB SSD", "16\" · 64GB · 2TB SSD", "13\" · 16GB · 1TB SSD",
            "12\" Tablet · 8GB · 256GB", "14\" · 8GB · 512GB SSD", "15\" · 32GB · 512GB SSD",
        ],
        priceList: [1299, 1499, 1899, 2399, 899, 1399, 1699, 2999, 1599, 799, 1099, 1799],
        imagePool: [
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1541807084-5b52b6ee6845?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1504707748692-419802cf939d?auto=format&fit=crop&w=900&q=85",
        ],
    },
    {
        category: "audio",
        count: 19,
        nameSuffix: "",
        brandFor: () => BRANDS.audio,
        namePool: [
            "Echo Buds", "Resonate Max", "Wave Over-Ear", "Pulse Sport", "Aria Studio",
            "Drift Buds", "Sonic Pro", "Tempo Mini", "Bass Line X", "Clarity One",
        ],
        specPool: [
            "ANC · 30h battery", "Hi-Res · Wireless", "Bluetooth 5.3 · 40mm driver",
            "Sweat-resistant · 8h battery", "Studio-grade · Wired + Wireless", "ANC · 24h battery",
            "Bluetooth 5.2 · Foldable", "True Wireless · 20h case", "Deep Bass · 35h battery",
            "Balanced Sound · 28h battery",
        ],
        priceList: [149, 299, 249, 99, 399, 179, 129, 89, 159, 199],
        imagePool: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",
        ],
    },
    {
        category: "wearables",
        count: 15,
        nameSuffix: "",
        brandFor: (i) => (i % 2 === 0 ? BRANDS.mobile : BRANDS.audio),
        namePool: [
            "Pulse Watch", "Fit Band 2", "Chrono Elite", "Aura Ring", "Trek GPS Watch",
            "Vital Band", "Orbit Watch SE", "Flex Tracker",
        ],
        specPool: [
            "AMOLED · 7-day battery", "Heart rate · 10-day battery", "GPS · Sapphire glass",
            "Sleep tracking · 5-day battery", "Rugged · GPS · 14-day battery", "SpO2 · 6-day battery",
            "Always-on display · 5ATM", "Step tracking · 12-day battery",
        ],
        priceList: [249, 79, 399, 199, 329, 99, 279, 59],
        imagePool: [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=85",
        ],
    },
    {
        category: "smart-home",
        count: 12,
        nameSuffix: "",
        brandFor: () => BRANDS.home,
        namePool: [
            "Glow Bulb Kit", "Hub Central", "Cam Watch 360", "Plug Smart 2-Pack",
            "Therma Thermostat", "Lock Secure Pro", "Sense Motion", "Speaker Home Mini",
        ],
        specPool: [
            "Wi-Fi · Voice control", "Zigbee + Wi-Fi hub", "1080p · Night vision",
            "Wi-Fi · Energy monitor", "Learning · App control", "Fingerprint + App unlock",
            "Motion + App alerts", "Wi-Fi · Voice assistant",
        ],
        priceList: [39, 129, 59, 29, 179, 199, 45, 69],
        imagePool: [
            "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=900&q=85",
        ],
    },
    {
        category: "accessories",
        count: 13,
        nameSuffix: "",
        brandFor: (i) => [BRANDS.home, BRANDS.compute, BRANDS.audio][i % 3],
        namePool: [
            "Charge Dock 65W", "Case Armor", "Stand Adjustable", "Cable Braided 2m",
            "Power Bank 20K", "Keyboard Compact", "Mouse Wireless Pro", "Screen Guard Pack",
        ],
        specPool: [
            "GaN · Fast charge", "Shockproof · MagSafe", "Aluminum · Foldable", "USB-C · Nylon braided",
            "20000mAh · 22.5W", "75% · Hot-swap switches", "2.4GHz · Silent click", "Tempered glass · 2-pack",
        ],
        priceList: [39, 25, 29, 15, 49, 89, 59, 19],
        imagePool: [
            "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85",
            "https://images.unsplash.com/photo-1587033411391-5d9e51cce126?auto=format&fit=crop&w=900&q=85",
        ],
    },
];

const PRODUCT_CATALOG = CATEGORY_CONFIGS.flatMap(buildCategoryProducts);

/* =========================================================
   2. HELPERS
   ========================================================= */

function computePriceBand(price) {
    if (price < 500) return "under-500";
    if (price < 1000) return "500-1000";
    if (price < 1500) return "1000-1500";
    return "over-1500";
}

function formatPrice(price) {
    return `$${price.toLocaleString("en-US")}`;
}

function renderProductCard(product) {
    const badgeHtml = product.badge
        ? `<span class="luxe-product-card-badge">${product.badge}</span>`
        : "";

    return `
        <div class="col-6 col-lg-4">
            <article class="luxe-product-card">
                <a class="luxe-product-card-media" href="product-detail.html">
                    <img src="${product.image}" alt="${product.name}">
                    ${badgeHtml}
                </a>
                <div class="luxe-product-card-body">
                    <p class="luxe-product-card-brand">${product.brandLabel}</p>
                    <h3><a href="product-detail.html">${product.name}</a></h3>
                    <p class="luxe-product-card-spec">${product.spec}</p>
                    <div class="luxe-product-card-footer">
                        <span class="luxe-product-card-price">${formatPrice(product.price)}</span>
                        <a class="luxe-product-card-action" href="#" data-add-to-cart="${product.id}"
                            aria-label="Add ${product.name} to bag">
                            <i class="bi bi-bag-plus" aria-hidden="true"></i>
                        </a>
                    </div>
                </div>
            </article>
        </div>`;
}

/* =========================================================
   3. FILTERING & RENDERING
   ========================================================= */

function initializeCategoryPage() {
    const grid = document.getElementById("luxeProductGrid");

    if (!grid) {
        return; // Not on the category page — do nothing.
    }

    const filterForm = document.querySelector("[data-luxe-filter-form]");
    const clearButton = document.querySelector("[data-luxe-filter-clear]");
    const resultCountEl = document.getElementById("luxeResultCount");
    const emptyStateEl = document.getElementById("luxeEmptyState");

    setStaticCategoryCounts();

    const getChecked = (name) =>
        Array.from(filterForm.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);

    function getFilteredProducts() {
        const categories = getChecked("category");
        const prices = getChecked("price");
        const brands = getChecked("brand");
        const ratingInput = filterForm.querySelector('input[name="rating"]:checked');
        const inStockOnly = filterForm.querySelector('input[name="availability"]:checked');

        const minRating = ratingInput ? parseFloat(ratingInput.value) : null;

        return PRODUCT_CATALOG.filter((product) => {
            if (categories.length && !categories.includes(product.category)) return false;
            if (prices.length && !prices.includes(computePriceBand(product.price))) return false;
            if (brands.length && !brands.includes(product.brandSlug)) return false;
            if (minRating !== null && product.rating < minRating) return false;
            if (inStockOnly && !product.inStock) return false;
            return true;
        });
    }

    function render() {
        const filtered = getFilteredProducts();

        grid.innerHTML = filtered.map(renderProductCard).join("");
        resultCountEl.textContent = filtered.length;

        if (emptyStateEl) {
            emptyStateEl.classList.toggle("d-none", filtered.length > 0);
        }
        grid.classList.toggle("d-none", filtered.length === 0);
    }

    function setStaticCategoryCounts() {
        document.querySelectorAll("[data-count-for]").forEach((el) => {
            const key = el.getAttribute("data-count-for");
            const count = PRODUCT_CATALOG.filter((p) => p.category === key).length;
            el.textContent = count;
        });
    }

    filterForm.addEventListener("change", (event) => {
        if (event.target.matches('input[type="checkbox"], input[type="radio"]')) {
            render();
        }
    });

    // "Add to Cart" — event delegation so it keeps working after every re-render.
    grid.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-add-to-cart]");

        if (!trigger) return;

        event.preventDefault();

        const product = PRODUCT_CATALOG.find((p) => p.id === trigger.getAttribute("data-add-to-cart"));

        if (!product || typeof luxeAddToCart !== "function") return;

        luxeAddToCart({
            id: product.id,
            name: product.name,
            brandLabel: product.brandLabel,
            spec: product.spec,
            image: product.image,
            price: product.price,
        });

        if (typeof luxeShowToast === "function") {
            luxeShowToast(`${product.name} added to your bag`);
        }
    });

    if (clearButton) {
        clearButton.addEventListener("click", () => {
            filterForm.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach((input) => {
                input.checked = false;
            });
            render();
        });
    }

    render();
}