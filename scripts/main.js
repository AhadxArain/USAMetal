"use strict";

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const mobileNavigation = document.querySelector("[data-mobile-navigation]");
const mobileLinks = mobileNavigation ? mobileNavigation.querySelectorAll("a") : [];
const structureButtons = document.querySelectorAll("[data-structure]");
const selectedStructureLabel = document.querySelector("[data-selected-label]");
const structureSelect = document.querySelector("[data-structure-select]");
const form = document.querySelector("[data-project-form]");
const formStatus = document.querySelector("[data-form-status]");
const yearElement = document.querySelector("[data-current-year]");

function updateHeader() {
    if (!header) {
        return;
    }
    header.classList.toggle("isScrolled", window.scrollY > 24);
}

function openMenu() {
    if (!menuButton || !mobileNavigation || !header) {
        return;
    }
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close navigation menu");
    mobileNavigation.classList.add("isOpen");
    header.classList.add("menuActive");
    document.body.classList.add("menuOpen");
}

function closeMenu() {
    if (!menuButton || !mobileNavigation || !header) {
        return;
    }
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    mobileNavigation.classList.remove("isOpen");
    header.classList.remove("menuActive");
    document.body.classList.remove("menuOpen");
}

function toggleMenu() {
    const isOpen = menuButton?.getAttribute("aria-expanded") === "true";
    if (isOpen) {
        closeMenu();
    } else {
        openMenu();
    }
}

// Support ESC key to close mobile menu
function handleMenuKeyboard(event) {
    if (event.key === "Escape") {
        closeMenu();
        menuButton?.focus();
    }
}

// Reset menu if viewport is resized to desktop width
function handleWindowResize() {
    if (window.innerWidth > 1180) {
        closeMenu();
    }
}

function selectStructure(button) {
    const selectedValue = button.dataset.structure;
    structureButtons.forEach((structureButton) => {
        const isSelected = structureButton === button;
        structureButton.classList.toggle("isSelected", isSelected);
        structureButton.setAttribute("aria-pressed", String(isSelected));
    });
    if (selectedStructureLabel) {
        selectedStructureLabel.textContent = selectedValue;
    }
    if (structureSelect) {
        structureSelect.value = selectedValue;
    }
}

function initializeStructureSelector() {
    structureButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectStructure(button);
        });
    });
}

function initializeFaq() {
    const faqButtons = document.querySelectorAll(".faqItem button");
    faqButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const controlsId = button.getAttribute("aria-controls");
            const answer = document.getElementById(controlsId);
            if (!answer) {
                return;
            }
            const currentlyExpanded = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", String(!currentlyExpanded));
            answer.hidden = currentlyExpanded;
        });
    });
}

function validateForm() {
    if (!form) {
        return false;
    }
    const requiredFields = form.querySelectorAll("[required]");
    let firstInvalidField = null;
    requiredFields.forEach((field) => {
        const isValid = field.checkValidity();
        field.setAttribute("aria-invalid", String(!isValid));
        if (!isValid && !firstInvalidField) {
            firstInvalidField = field;
        }
    });
    if (firstInvalidField) {
        firstInvalidField.focus();
        if (formStatus) {
            formStatus.textContent = "Please complete the required fields.";
        }
        return false;
    }
    return true;
}

function initializeForm() {
    if (!form) {
        return;
    }
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!validateForm()) {
            return;
        }
        if (formStatus) {
            formStatus.textContent = "Your project details are ready. Connect this form to the company email or customer management system before public launch.";
        }
    });
    form.addEventListener("input", (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
            target.removeAttribute("aria-invalid");
        }
        if (formStatus) {
            formStatus.textContent = "";
        }
    });
}

function initializeRevealAnimations() {
    const revealElements = document.querySelectorAll(".reveal");
    
    // Safety Fallback / Progressive Enhancement
    if (!revealElements.length || !("IntersectionObserver" in window)) {
        revealElements.forEach(el => el.classList.add("isVisible"));
        return;
    }

    // Safety check for Reduced Motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
        revealElements.forEach(el => el.classList.add("isVisible"));
        return;
    }

    // Initialize state
    document.body.classList.add("motionReady");
    revealElements.forEach((element) => {
        element.classList.add("isPrepared");
    });

    // Shared intersection observer
    const observerOptions = {
        root: null,
        threshold: 0.01, // Trigger as soon as 1% is visible
        rootMargin: "0px 0px -40px 0px" // Trigger shortly before element enters viewport center
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const element = entry.target;
                
                // Skip hero items because they are handled by load stagger sequence
                if (element.closest(".heroSection")) {
                    return;
                }

                element.classList.add("isVisible");
                observer.unobserve(element); // Animate only once
            }
        });
    }, observerOptions);

    // Observe elements, excluding hero elements
    revealElements.forEach((element) => {
        if (!element.closest(".heroSection")) {
            revealObserver.observe(element);
        }
    });

    // Staggered sequence for Hero Section elements on page load
    const heroSection = document.querySelector(".heroSection");
    if (heroSection) {
        const orderedHero = [
            heroSection.querySelector(".eyebrow.reveal"),
            heroSection.querySelector("h1.reveal"),
            heroSection.querySelector(".heroDescription.reveal"),
            heroSection.querySelector(".heroActions.reveal"),
            heroSection.querySelector(".heroTrust.reveal"),
            heroSection.querySelector(".heroVisualFrame.reveal"),
            heroSection.querySelector(".heroSpecification.reveal")
        ].filter(Boolean);

        orderedHero.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add("isVisible");
            }, index * 100); // 100ms stagger, total ~700ms delay, under 1.5s total duration
        });
    }

    // Safety timeout fallback: force reveal anything not visible after 2.5 seconds
    setTimeout(() => {
        revealElements.forEach((el) => {
            if (!el.classList.contains("isVisible")) {
                el.classList.add("isVisible");
            }
        });
    }, 2500);
}

function setCurrentYear() {
    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }
}

function initializeNavigation() {
    menuButton?.addEventListener("click", toggleMenu);
    mobileLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", handleMenuKeyboard);
    window.addEventListener("resize", handleWindowResize);
    window.addEventListener("scroll", updateHeader, { passive: true });
    
    // Close mobile menu when tapping outside of header/navigation area
    document.addEventListener("click", (event) => {
        if (!mobileNavigation || !menuButton) {
            return;
        }
        const isOpen = mobileNavigation.classList.contains("isOpen");
        if (isOpen && !mobileNavigation.contains(event.target) && !menuButton.contains(event.target)) {
            closeMenu();
        }
    });

    updateHeader();
}

function initializeApplication() {
    initializeNavigation();
    initializeStructureSelector();
    initializeFaq();
    initializeForm();
    initializeRevealAnimations();
    setCurrentYear();
}

document.addEventListener("DOMContentLoaded", initializeApplication);