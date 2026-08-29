"use strict";

/**
 * LUXE Global JavaScript
 * File: js/script.js
 *
 * This file will contain functionality shared across
 * multiple pages in later development stages.
 */

document.addEventListener("DOMContentLoaded", () => {
    initializeLuxeApp();
});

/**
 * Initializes global LUXE functionality.
 *
 * More shared functions will be added gradually,
 * only when they are required by a development stage.
 */
function initializeLuxeApp() {
    document.documentElement.classList.add("luxe-js-ready");

    console.info("LUXE interface foundation initialized.");
}


"use strict";

/**
 * LUXE Global JavaScript
 * File: js/script.js
 *
 * This file will contain functionality shared across
 * multiple pages in later development stages.
 */

document.addEventListener("DOMContentLoaded", () => {
    initializeLuxeApp();
});

/**
 * Initializes global LUXE functionality.
 *
 * More shared functions will be added gradually,
 * only when they are required by a development stage.
 */
function initializeLuxeApp() {
    document.documentElement.classList.add("luxe-js-ready");

    initializeAuthTabs();
    initializePasswordToggles();

    console.info("LUXE interface foundation initialized.");
}

/**
 * Handles the Sign In / Create Account tab switching
 * on the login page (pages/login.html).
 *
 * Safely does nothing on pages that don't include
 * the auth tab markup.
 */
function initializeAuthTabs() {
    const tabButtons = document.querySelectorAll("[data-luxe-auth-tab]");
    const switchButtons = document.querySelectorAll("[data-luxe-auth-switch]");

    if (!tabButtons.length) {
        return;
    }

    const activateAuthTab = (targetName) => {
        tabButtons.forEach((button) => {
            const isTarget = button.dataset.luxeAuthTab === targetName;
            button.classList.toggle("is-active", isTarget);
            button.setAttribute("aria-selected", String(isTarget));
        });

        document.querySelectorAll("[data-luxe-auth-panel]").forEach((panel) => {
            const isTarget = panel.dataset.luxeAuthPanel === targetName;
            panel.hidden = !isTarget;
        });
    };

    tabButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activateAuthTab(button.dataset.luxeAuthTab);
        });
    });

    switchButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activateAuthTab(button.dataset.luxeAuthSwitch);
        });
    });
}

/**
 * Handles show/hide password toggles.
 *
 * Safely does nothing on pages without password fields.
 */
function initializePasswordToggles() {
    const toggleButtons = document.querySelectorAll("[data-luxe-password-toggle]");

    if (!toggleButtons.length) {
        return;
    }

    toggleButtons.forEach((button) => {
        const fieldId = button.dataset.luxePasswordToggle;
        const field = document.getElementById(fieldId);
        const icon = button.querySelector("i");

        if (!field) {
            return;
        }

        button.addEventListener("click", () => {
            const isHidden = field.type === "password";

            field.type = isHidden ? "text" : "password";
            button.setAttribute("aria-pressed", String(isHidden));
            button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");

            if (icon) {
                icon.classList.toggle("bi-eye", !isHidden);
                icon.classList.toggle("bi-eye-slash", isHidden);
            }
        });
    });
}