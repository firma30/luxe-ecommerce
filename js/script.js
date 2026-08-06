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