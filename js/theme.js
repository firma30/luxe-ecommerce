"use strict";

/**
 * LUXE Theme Toggle (Light / Dark Mode)
 * File: js/theme.js
 *
 * Pairs with the inline anti-flash script in <head> of every page,
 * which sets data-theme on <html> before first paint. This file
 * only needs to wire up click handling and keep buttons in sync.
 */

(function () {
    var STORAGE_KEY = "luxe-theme";

    function getStoredTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            return null;
        }
    }

    function setStoredTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            /* Storage unavailable (private mode, etc.) — theme just won't persist. */
        }
    }

    function getCurrentTheme() {
        return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }

    function syncToggleButtons(theme) {
        var isDark = theme === "dark";

        document.querySelectorAll(".luxe-theme-toggle").forEach(function (button) {
            button.setAttribute("aria-pressed", isDark ? "true" : "false");
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        syncToggleButtons(theme);
    }

    function toggleTheme() {
        var next = getCurrentTheme() === "dark" ? "light" : "dark";

        setStoredTheme(next);
        applyTheme(next);
    }

    document.addEventListener("DOMContentLoaded", function () {
        // The inline head script already set the correct data-theme
        // before paint; just sync button states and wire up clicks.
        syncToggleButtons(getCurrentTheme());

        document.querySelectorAll(".luxe-theme-toggle").forEach(function (button) {
            button.addEventListener("click", toggleTheme);
        });

        // Follow the OS-level preference if the user hasn't picked one explicitly.
        if (!getStoredTheme() && window.matchMedia) {
            window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (event) {
                if (!getStoredTheme()) {
                    applyTheme(event.matches ? "dark" : "light");
                }
            });
        }
    });
})();