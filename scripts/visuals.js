/**
 * Aurora & Co. - UI Modules
 * Navigation, animations, tabs, portfolio, counters, carousel,
 * accordions, team bios, cursor light, reading progress, back to top.
 */
(() => {
    "use strict";

    const { AppState, DOM, AuroraRegisterInit, prefersReducedMotion, hasFinePointer } = window.Aurora;

    // ========== UI MODULE DEFINITIONS ==========

    const initNavigation = () => {
        const body = document.body;
        const nav = DOM.select(".nav");
        const menuToggle = DOM.select(".menu-toggle");
        const mobilePanel = DOM.select(".mobile-panel");
        const announcement = DOM.select(".announcement-bar");

        // Keep the fixed nav aligned with the announcement bar height.
        const syncAnnouncementOffset = () => {
            const height = announcement ? Math.round(announcement.getBoundingClientRect().height) : 0;
            document.documentElement.style.setProperty("--nav-height", `${height}px`);
        };

        syncAnnouncementOffset();
        if (announcement && "ResizeObserver" in window) {
            new ResizeObserver(syncAnnouncementOffset).observe(announcement);
        }

        if (nav) {
            let ticking = false;
            const setScrolledState = () => {
                nav.classList.toggle("is-scrolled", window.scrollY > 24);
                ticking = false;
            };
            const onScroll = () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(setScrolledState);
            };

            setScrolledState();
            DOM.on(window, "scroll", onScroll, { passive: true });
        }

        if (!menuToggle || !mobilePanel) return;

        mobilePanel.inert = true;

        const closeMenu = ({ returnFocus = true } = {}) => {
            body.classList.remove("menu-open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
            mobilePanel.inert = true;
            if (returnFocus) menuToggle.focus();
        };

        const openMenu = () => {
            body.classList.add("menu-open");
            menuToggle.setAttribute("aria-expanded", "true");
            menuToggle.setAttribute("aria-label", "Close menu");
            mobilePanel.inert = false;
            const firstLink = DOM.focusables(mobilePanel)[0];
            if (firstLink) {
                requestAnimationFrame(() => firstLink.focus());
            }
        };

        DOM.on(menuToggle, "click", () => {
            if (body.classList.contains("menu-open")) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        DOM.delegate(mobilePanel, "click", "a", () => {
            closeMenu({ returnFocus: false });
        });

        DOM.on(document, "keydown", (e) => {
            if (!body.classList.contains("menu-open")) return;

            if (e.key === "Escape") {
                e.preventDefault();
                closeMenu();
                return;
            }

            if (e.key !== "Tab") return;

            const focusables = [menuToggle, ...DOM.focusables(mobilePanel)];
            if (!focusables.length) return;

            const first = focusables[0];
            const last = focusables[focusables.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });

        const desktopQuery = window.matchMedia("(min-width: 981px)");
        const handleDesktopChange = (event) => {
            if (event.matches && body.classList.contains("menu-open")) {
                closeMenu({ returnFocus: false });
            }
        };
        if (desktopQuery.addEventListener) {
            desktopQuery.addEventListener("change", handleDesktopChange);
        } else if (desktopQuery.addListener) {
            desktopQuery.addListener(handleDesktopChange);
        }
    };

    const initEntranceAnimations = () => {
        const reveals = DOM.selectAll(".reveal");
        if (reveals.length === 0) return;

        if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
            reveals.forEach((el) => el.classList.add("in-view"));
            return;
        }

        reveals.forEach((el, index) => {
            el.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
        });

        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in-view");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
        );

        reveals.forEach((el) => revealObserver.observe(el));
    };

    const initServiceTabs = () => {
        const tabList = DOM.select(".service-tabs");
        if (!tabList) return;

        const tabs = DOM.selectAll(".tab-btn", tabList);
        const panels = DOM.selectAll(".service-panel");
        if (!tabs.length || !panels.length) return;

        const activate = (tab, { focus = false } = {}) => {
            const targetPanel = document.getElementById(tab.getAttribute("aria-controls"));
            if (!targetPanel) return;

            tabs.forEach((item) => {
                const selected = item === tab;
                item.setAttribute("aria-selected", String(selected));
                item.tabIndex = selected ? 0 : -1;
            });

            panels.forEach((panel) => {
                const active = panel === targetPanel;
                panel.classList.toggle("active", active);
                panel.hidden = !active;
            });

            if (focus) tab.focus();
        };

        const initialTab = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
        activate(initialTab);

        DOM.on(tabList, "click", (event) => {
            const tab = event.target.closest(".tab-btn");
            if (tab) activate(tab);
        });

        DOM.on(tabList, "keydown", (event) => {
            const current = document.activeElement.closest(".tab-btn");
            if (!current) return;

            const index = tabs.indexOf(current);
            let nextIndex = null;

            if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
            else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = tabs.length - 1;

            if (nextIndex !== null) {
                event.preventDefault();
                activate(tabs[nextIndex], { focus: true });
            }
        });
    };

    const initPortfolio = () => {
        const workList = DOM.select(".work-list");
        const workImage = DOM.select(".work-image");
        const filterContainer = DOM.select("[data-work-filters]");
        const workItems = DOM.selectAll("[data-project-item]");
        const filterStatus = DOM.select("#workFilterStatus");

        if (filterContainer && workItems.length > 0) {
            const pills = DOM.selectAll(".filter-pill", filterContainer);

            pills.forEach((pill) => {
                pill.setAttribute("aria-pressed", String(pill.classList.contains("active")));
            });

            DOM.delegate(filterContainer, "click", ".filter-pill", (event, activePill) => {
                pills.forEach((pill) => {
                    const selected = pill === activePill;
                    pill.classList.toggle("active", selected);
                    pill.setAttribute("aria-pressed", String(selected));
                });

                const filter = activePill.dataset.filter;
                let visibleCount = 0;

                workItems.forEach((item) => {
                    const isMatched = filter === "all" || item.dataset.category === filter;
                    item.classList.toggle("hidden-project", !isMatched);
                    item.hidden = !isMatched;
                    if (isMatched) visibleCount += 1;
                });

                if (filterStatus) {
                    filterStatus.textContent = `Showing ${visibleCount} of ${workItems.length} projects.`;
                }
            });
        }

        if (workList && workImage && hasFinePointer() && !prefersReducedMotion()) {
            let activeAnimateFrame = null;

            DOM.delegate(workList, "pointerover", ".work-item", (event, item) => {
                if (event.pointerType === "touch") return;
                const imageUrl = item.dataset.image;
                if (imageUrl) {
                    workImage.style.backgroundImage = `url("${imageUrl}")`;
                    workImage.classList.add("visible");
                }
            });

            DOM.delegate(workList, "pointermove", ".work-item", (event) => {
                if (activeAnimateFrame) cancelAnimationFrame(activeAnimateFrame);
                activeAnimateFrame = requestAnimationFrame(() => {
                    workImage.style.setProperty("--x", `${event.clientX}px`);
                    workImage.style.setProperty("--y", `${event.clientY}px`);
                });
            });

            DOM.delegate(workList, "pointerout", ".work-item", (event, item) => {
                if (event.relatedTarget && item.contains(event.relatedTarget)) return;
                workImage.classList.remove("visible");
            });
        }
    };

    const initCounters = () => {
        const counters = DOM.selectAll(".counter");
        if (counters.length === 0) return;

        const renderFinal = (el) => {
            const targetVal = Number(el.dataset.target);
            const prefix = el.dataset.prefix || "";
            const suffix = el.dataset.suffix || "";
            const isDecimal = String(targetVal).includes(".");
            DOM.safeText(el, `${prefix}${isDecimal ? targetVal.toFixed(1) : Math.round(targetVal)}${suffix}`);
        };

        if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
            counters.forEach(renderFinal);
            return;
        }

        const counterObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    const targetVal = Number(el.dataset.target);
                    const prefix = el.dataset.prefix || "";
                    const suffix = el.dataset.suffix || "";
                    const isDecimal = String(targetVal).includes(".");
                    const startTime = performance.now();
                    const duration = 1300;

                    const step = (now) => {
                        const progress = Math.min((now - startTime) / duration, 1);
                        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
                        const currentVal = targetVal * easeOutCubic;

                        DOM.safeText(el, `${prefix}${isDecimal ? currentVal.toFixed(1) : Math.round(currentVal)}${suffix}`);

                        if (progress < 1) requestAnimationFrame(step);
                    };

                    requestAnimationFrame(step);
                    counterObserver.unobserve(el);
                });
            },
            { threshold: 0.45 }
        );

        counters.forEach((counter) => counterObserver.observe(counter));
    };

    const initQuotesCarousel = () => {
        const stage = DOM.select(".quote-stage");
        const quotes = DOM.selectAll(".quote");
        const dotContainer = DOM.select(".quote-nav");
        const dots = DOM.selectAll(".quote-dot");

        if (quotes.length === 0 || dots.length === 0) return;

        const showQuote = (index) => {
            AppState.quoteIndex = index;
            quotes.forEach((quote, i) => {
                const active = i === index;
                quote.classList.toggle("active", active);
                quote.hidden = !active;
                quote.setAttribute("aria-hidden", String(!active));
            });
            dots.forEach((dot, i) => {
                const active = i === index;
                dot.classList.toggle("active", active);
                dot.setAttribute("aria-pressed", String(active));
            });
        };

        const stopTimer = () => {
            if (AppState.quoteInterval) {
                clearInterval(AppState.quoteInterval);
                AppState.quoteInterval = null;
            }
        };

        const startTimer = () => {
            stopTimer();
            if (prefersReducedMotion() || AppState.quotePaused || document.hidden) return;
            AppState.quoteInterval = setInterval(() => {
                showQuote((AppState.quoteIndex + 1) % quotes.length);
            }, 5200);
        };

        showQuote(0);

        if (dotContainer) {
            DOM.delegate(dotContainer, "click", ".quote-dot", (event, selectedDot) => {
                const index = dots.indexOf(selectedDot);
                if (index !== -1) {
                    showQuote(index);
                    startTimer();
                }
            });
        }

        if (stage) {
            DOM.on(stage, "pointerenter", () => {
                AppState.quotePaused = true;
                stopTimer();
            });
            DOM.on(stage, "pointerleave", () => {
                AppState.quotePaused = false;
                startTimer();
            });
            DOM.on(stage, "focusin", () => {
                AppState.quotePaused = true;
                stopTimer();
            });
            DOM.on(stage, "focusout", (event) => {
                if (event.relatedTarget && stage.contains(event.relatedTarget)) return;
                AppState.quotePaused = false;
                startTimer();
            });
        }

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) stopTimer();
            else startTimer();
        });

        startTimer();
    };

    const initFaqAccordion = () => {
        const wrappers = DOM.selectAll(".faq-wrap");
        if (!wrappers.length) return;

        wrappers.forEach((wrapper) => {
            const buttons = DOM.selectAll(".faq-question", wrapper);

            const getAnswer = (button) => {
                const id = button.getAttribute("aria-controls");
                return id ? document.getElementById(id) : button.nextElementSibling;
            };

            buttons.forEach((button) => {
                const answer = getAnswer(button);
                if (!answer) return;
                if (button.getAttribute("aria-expanded") === "true") {
                    answer.setAttribute("aria-hidden", "false");
                    answer.style.maxHeight = `${answer.scrollHeight}px`;
                } else {
                    answer.setAttribute("aria-hidden", "true");
                    answer.style.maxHeight = null;
                }
            });

            DOM.delegate(wrapper, "click", ".faq-question", (event, button) => {
                const answer = getAnswer(button);
                const isOpen = button.getAttribute("aria-expanded") === "true";

                buttons.forEach((other) => {
                    if (other === button) return;
                    other.setAttribute("aria-expanded", "false");
                    const otherAnswer = getAnswer(other);
                    if (otherAnswer) {
                        otherAnswer.style.maxHeight = null;
                        otherAnswer.setAttribute("aria-hidden", "true");
                    }
                });

                button.setAttribute("aria-expanded", String(!isOpen));

                if (answer) {
                    answer.style.maxHeight = isOpen ? null : `${answer.scrollHeight}px`;
                    answer.setAttribute("aria-hidden", String(isOpen));
                }
            });
        });
    };

    const initTeamBios = () => {
        const teamList = DOM.select(".team-list");
        if (!teamList) return;

        DOM.delegate(teamList, "click", ".team-header", (event, header) => {
            const panelId = header.getAttribute("aria-controls");
            const panel = panelId ? document.getElementById(panelId) : header.nextElementSibling;
            if (!panel) return;

            const isOpen = header.getAttribute("aria-expanded") === "true";
            header.setAttribute("aria-expanded", String(!isOpen));
            header.closest(".team-person")?.classList.toggle("active", !isOpen);
            panel.style.maxHeight = isOpen ? null : `${panel.scrollHeight}px`;
            panel.setAttribute("aria-hidden", String(isOpen));
        });
    };

    const initCursorLight = () => {
        const cursorLight = DOM.select(".cursor-light");
        if (!cursorLight || !hasFinePointer() || prefersReducedMotion()) return;

        let cursorAnimateFrame = null;

        DOM.on(window, "pointermove", (event) => {
            if (cursorAnimateFrame) cancelAnimationFrame(cursorAnimateFrame);
            cursorAnimateFrame = requestAnimationFrame(() => {
                cursorLight.style.setProperty("--x", `${event.clientX}px`);
                cursorLight.style.setProperty("--y", `${event.clientY}px`);
            });
        }, { passive: true });
    };

    const initBackToTop = () => {
        const backTopBtn = DOM.select("#backTop");
        if (!backTopBtn) return;

        let ticking = false;
        const update = () => {
            backTopBtn.classList.toggle("show", window.scrollY > 300);
            ticking = false;
        };

        DOM.on(window, "scroll", () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        }, { passive: true });

        DOM.on(backTopBtn, "click", () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
        });
    };

    const initReadingProgress = () => {
        const bar = DOM.select(".reading-progress span");
        const article = DOM.select(".article-body") || DOM.select(".legal-body");
        if (!bar || !article) return;

        let ticking = false;
        const update = () => {
            const rect = article.getBoundingClientRect();
            const total = rect.height - window.innerHeight;
            const progress = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
            bar.style.transform = `scaleX(${progress})`;
            ticking = false;
        };

        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
        };

        update();
        DOM.on(window, "scroll", onScroll, { passive: true });
        DOM.on(window, "resize", onScroll, { passive: true });
    };

    const initTocSpy = () => {
        const toc = DOM.select(".toc");
        if (!toc || !("IntersectionObserver" in window)) return;

        const headings = DOM.selectAll(".prose h2[id]");
        if (!headings.length) return;

        const links = new Map();
        DOM.selectAll('a[href^="#"]', toc).forEach((link) => {
            links.set(link.getAttribute("href").slice(1), link);
        });

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    links.forEach((link) => {
                        link.classList.remove("is-active");
                        link.removeAttribute("aria-current");
                    });
                    const link = links.get(entry.target.id);
                    if (link) {
                        link.classList.add("is-active");
                        link.setAttribute("aria-current", "location");
                    }
                });
            },
            { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
        );

        headings.forEach((heading) => observer.observe(heading));
    };

    // ========== REGISTER UI MODULES ==========
    AuroraRegisterInit(initNavigation);
    AuroraRegisterInit(initEntranceAnimations);
    AuroraRegisterInit(initServiceTabs);
    AuroraRegisterInit(initPortfolio);
    AuroraRegisterInit(initCounters);
    AuroraRegisterInit(initQuotesCarousel);
    AuroraRegisterInit(initFaqAccordion);
    AuroraRegisterInit(initTeamBios);
    AuroraRegisterInit(initCursorLight);
    AuroraRegisterInit(initBackToTop);
    AuroraRegisterInit(initReadingProgress);
    AuroraRegisterInit(initTocSpy);
})();
