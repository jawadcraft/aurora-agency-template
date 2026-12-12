/**
 * Aurora & Co. - Business Modules
 * Calculator, telemetry dashboard, lead forms, cookie consent.
 */
(() => {
    "use strict";

    const { AppState, DOM, AuroraRegisterInit, prefersReducedMotion } = window.Aurora;

    // ========== BUSINESS MODULE DEFINITIONS ==========

    const initCalculator = () => {
        const lenRange = DOM.select("#lenRange");
        const teamRange = DOM.select("#teamRange");
        const lenVal = DOM.select("#lenVal");
        const teamVal = DOM.select("#teamVal");
        const priceVal = DOM.select("#priceVal");
        const priceRange = DOM.select("#priceRange");
        const sumLen = DOM.select("#sumLen");
        const sumTeam = DOM.select("#sumTeam");
        const sumScope = DOM.select("#sumScope");
        const sumUrg = DOM.select("#sumUrg");
        const scopeChips = DOM.select("#scopeChips");
        const urgChips = DOM.select("#urgChips");
        const announce = DOM.select("#calcAnnounce");

        if (!lenRange || !teamRange) return;

        const fmtPrice = (amount) =>
            amount >= 1000000
                ? `Rs ${(amount / 1000000).toFixed(1)}M`
                : `Rs ${Math.round(amount / 1000)}k`;

        const recalc = ({ announceResult = false } = {}) => {
            const weeks = Number(lenRange.value);
            const teamSize = Number(teamRange.value);
            const totalEst = weeks * teamSize * 800000 * AppState.calculator.scopeMult * AppState.calculator.urgMult;

            lenRange.setAttribute("aria-valuetext", `${weeks} weeks`);
            teamRange.setAttribute("aria-valuetext", `${teamSize} people`);

            DOM.safeText(lenVal, `${weeks} weeks`);
            DOM.safeText(teamVal, `${teamSize} people`);
            DOM.safeText(priceVal, fmtPrice(totalEst));

            if (priceRange) {
                priceRange.textContent = `PKR · Range ${fmtPrice(totalEst * 0.85)} – ${fmtPrice(totalEst * 1.17)}`;
            }

            DOM.safeText(sumLen, `${weeks} weeks`);
            DOM.safeText(sumTeam, `${teamSize} senior`);
            DOM.safeText(sumScope, AppState.calculator.scopeName);
            DOM.safeText(sumUrg, AppState.calculator.urgName);

            if (announceResult && announce) {
                announce.textContent = `Estimated investment ${fmtPrice(totalEst)}, range ${fmtPrice(totalEst * 0.85)} to ${fmtPrice(totalEst * 1.17)}.`;
            }
        };

        const wireChips = (container, key, nameKey) => {
            if (!container) return;
            const chips = DOM.selectAll(".calc-chip", container);
            chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.classList.contains("active"))));

            DOM.delegate(container, "click", ".calc-chip", (event, clickedChip) => {
                chips.forEach((chip) => {
                    const selected = chip === clickedChip;
                    chip.classList.toggle("active", selected);
                    chip.setAttribute("aria-pressed", String(selected));
                });

                AppState.calculator[key] = parseFloat(clickedChip.dataset.mult);
                AppState.calculator[nameKey] = clickedChip.textContent.replace(/\s+/g, " ").trim();
                recalc({ announceResult: true });
            });
        };

        wireChips(scopeChips, "scopeMult", "scopeName");
        wireChips(urgChips, "urgMult", "urgName");

        DOM.on(lenRange, "input", () => recalc());
        DOM.on(teamRange, "input", () => recalc());
        DOM.on(lenRange, "change", () => recalc({ announceResult: true }));
        DOM.on(teamRange, "change", () => recalc({ announceResult: true }));

        recalc();
    };

    const initTelemetryDashboard = () => {
        const simulateBtn = DOM.select("#simulateDashboardBtn");
        const dCtr = DOM.select("#dashCtr");
        const dCac = DOM.select("#dashCac");
        const dVal = DOM.select("#dashVal");
        const statusText = DOM.select("#telemetryStatus");

        if (!simulateBtn) return;

        DOM.on(simulateBtn, "click", () => {
            DOM.safeText(statusText, "Processing signal…");
            simulateBtn.disabled = true;
            simulateBtn.setAttribute("aria-busy", "true");

            const bars = Array.from({ length: 10 }, (_, i) => DOM.select(`#bar${i + 1}`));

            window.setTimeout(() => {
                const ctrFloat = (Math.random() * (4.8 - 1.9) + 1.9).toFixed(2);
                const cacInt = Math.floor(Math.random() * (90000 - 30000) + 30000);
                const pipelineMultiplier = (Math.random() * (3.8 - 1.1) + 1.1).toFixed(1);

                DOM.safeText(dCtr, `${ctrFloat}%`);
                DOM.safeText(dCac, `-Rs ${cacInt.toLocaleString("en-PK")}`);
                DOM.safeText(dVal, `${pipelineMultiplier}x`);
                DOM.safeText(statusText, "System optimized");

                simulateBtn.disabled = false;
                simulateBtn.removeAttribute("aria-busy");

                bars.forEach((bar) => {
                    if (!bar) return;
                    const randomHeight = Math.floor(Math.random() * (98 - 15) + 15);
                    bar.style.height = `${randomHeight}%`;
                });
            }, prefersReducedMotion() ? 50 : 1100);
        });
    };

    const initCookieConsent = () => {
        const cookieBanner = DOM.select("#cookieBanner");
        if (!cookieBanner) return;

        const read = (storage, key) => {
            try {
                return window[storage].getItem(key);
            } catch (error) {
                return null;
            }
        };

        const write = (storage, key, value) => {
            try {
                window[storage].setItem(key, value);
            } catch (error) {
                /* Storage can be unavailable in private modes - the banner still closes. */
            }
        };

        const accepted = read("localStorage", "aurora-cookies");
        const dismissed = read("sessionStorage", "aurora-cookies-dismissed");

        if (!accepted && !dismissed) {
            window.setTimeout(() => cookieBanner.classList.add("show"), 1200);
        }

        const closeCookies = (consentValue) => {
            if (consentValue === "accepted") {
                write("localStorage", "aurora-cookies", consentValue);
            } else {
                write("sessionStorage", "aurora-cookies-dismissed", consentValue);
            }
            cookieBanner.classList.remove("show");
        };

        DOM.delegate(cookieBanner, "click", "#cookieAccept", () => closeCookies("accepted"));
        DOM.delegate(cookieBanner, "click", "#cookieLater", () => closeCookies("dismissed"));
    };

    const initLeadForms = () => {
        const attachFieldError = (field, message) => {
            field.setAttribute("aria-invalid", "true");
            const errorId = `${field.id}-error`;
            let error = document.getElementById(errorId);

            if (!error) {
                error = document.createElement("span");
                error.id = errorId;
                error.className = "field-error";
                field.insertAdjacentElement("afterend", error);
            }

            error.textContent = message;
            const describedBy = new Set((field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean));
            describedBy.add(errorId);
            field.setAttribute("aria-describedby", Array.from(describedBy).join(" "));
        };

        const clearFieldError = (field) => {
            field.removeAttribute("aria-invalid");
            const error = document.getElementById(`${field.id}-error`);
            if (error) error.remove();
            const describedBy = (field.getAttribute("aria-describedby") || "")
                .split(/\s+/)
                .filter((id) => id && id !== `${field.id}-error`);
            if (describedBy.length) field.setAttribute("aria-describedby", describedBy.join(" "));
            else field.removeAttribute("aria-describedby");
        };

        const setStatus = (element, message, state) => {
            if (!element) return;
            element.textContent = message;
            element.classList.toggle("is-error", state === "error");
            element.classList.toggle("is-success", state === "success");
        };

        const validateFields = (form, fields) => {
            let firstInvalid = null;
            fields.forEach((field) => {
                clearFieldError(field);
                if (!field.checkValidity()) {
                    const message = field.validity.valueMissing
                        ? "This field is required."
                        : field.validity.typeMismatch
                            ? "Please enter a valid email address."
                            : "Please check this field.";
                    attachFieldError(field, message);
                    if (!firstInvalid) firstInvalid = field;
                }
            });
            if (firstInvalid) {
                firstInvalid.focus();
                return false;
            }
            return true;
        };

        const contactForm = DOM.select("#contactForm");
        const contactStatus = DOM.select("#formNote");

        if (contactForm) {
            const fields = DOM.selectAll("input, select, textarea", contactForm);

            fields.forEach((field) => {
                DOM.on(field, "input", () => clearFieldError(field));
                DOM.on(field, "change", () => clearFieldError(field));
            });

            DOM.on(contactForm, "submit", (event) => {
                event.preventDefault();

                if (!validateFields(contactForm, fields)) {
                    setStatus(contactStatus, "Please fix the highlighted fields and try again.", "error");
                    return;
                }

                const name = DOM.select("#name", contactForm)?.value.trim() || "there";
                contactForm.reset();
                setStatus(
                    contactStatus,
                    `Thanks, ${name}. Your note is ready to send - connect this form to your inbox or email hello@auroraandco.com.`,
                    "success"
                );
            });
        }

        const newsletterForm = DOM.select("#newsletterForm");
        const newsletterStatus = DOM.select("#newsletterStatus");

        if (newsletterForm) {
            const email = DOM.select("#newsEmail", newsletterForm);

            DOM.on(newsletterForm, "submit", (event) => {
                event.preventDefault();

                if (!email || !email.checkValidity()) {
                    if (email) {
                        attachFieldError(email, "Please enter a valid email address.");
                        email.focus();
                    }
                    setStatus(newsletterStatus, "Please enter a valid email address.", "error");
                    return;
                }

                clearFieldError(email);
                newsletterForm.reset();
                setStatus(newsletterStatus, "Thanks. Connect this form to your email platform to start sending the Aurora Letter.", "success");
            });

            DOM.on(email, "input", () => clearFieldError(email));
        }
    };

    const initCurrentYear = () => {
        DOM.selectAll("[data-year]").forEach((element) => {
            element.textContent = String(new Date().getFullYear());
        });
    };

    // ========== REGISTER BUSINESS MODULES ==========
    AuroraRegisterInit(initCalculator);
    AuroraRegisterInit(initTelemetryDashboard);
    AuroraRegisterInit(initCookieConsent);
    AuroraRegisterInit(initLeadForms);
    AuroraRegisterInit(initCurrentYear);
})();
