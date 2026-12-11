/**
 * Aurora & Co. - Core Foundation
 * Central state, DOM utilities, and module registration.
 */
(() => {
    "use strict";

    // ==========================================
    // 1. CENTRALIZED APPLICATION STATE
    // ==========================================
    const AppState = {
        quoteIndex: 0,
        quoteInterval: null,
        quotePaused: false,
        calculator: {
            scopeMult: 1.0,
            scopeName: "Strategy",
            urgMult: 1.0,
            urgName: "Standard"
        }
    };

    // ==========================================
    // 2. PERFORMANCE & ACCESSIBILITY UTILITIES
    // ==========================================
    const prefersReducedMotion = () =>
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hasFinePointer = () =>
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const FOCUSABLE = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    const DOM = {
        select: (selector, parent = document) => parent.querySelector(selector),
        selectAll: (selector, parent = document) => Array.from(parent.querySelectorAll(selector)),

        on: (element, event, handler, options = {}) => {
            if (element) {
                element.addEventListener(event, handler, options);
            }
        },

        delegate: (parent, event, selector, handler, options = {}) => {
            if (!parent) return;
            parent.addEventListener(event, (e) => {
                const target = e.target.closest(selector);
                if (target && parent.contains(target)) {
                    handler(e, target);
                }
            }, options);
        },

        safeText: (element, text) => {
            if (element) element.textContent = text;
        },

        focusables: (parent) =>
            Array.from(parent.querySelectorAll(FOCUSABLE)).filter(
                (el) => !el.hasAttribute("inert") && el.getClientRects().length > 0
            )
    };

    // ==========================================
    // 3. MODULE REGISTRATION SYSTEM
    // ==========================================
    const _initQueue = [];

    function AuroraRegisterInit(initFn) {
        if (typeof initFn === "function") {
            _initQueue.push(initFn);
        }
    }

    function initApp() {
        _initQueue.forEach((fn) => {
            try {
                fn();
            } catch (error) {
                console.error("Aurora module failed to initialise:", error);
            }
        });
    }

    // Expose globally (used by visuals.js and data_modules.js)
    window.Aurora = {
        AppState,
        DOM,
        AuroraRegisterInit,
        prefersReducedMotion,
        hasFinePointer
    };

    // ==========================================
    // 4. COORDINATOR INITIALIZATION
    // ==========================================
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initApp);
    } else {
        initApp();
    }
})();
