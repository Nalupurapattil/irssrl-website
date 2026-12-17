/**
 * @file Header navigation: drop-down cards and the full-screen menu used on small
 * screens.
 */

import { select, selectAll } from "./utils/dom.js";

/**
 * Opens or closes one drop-down, keeping screen readers informed.
 *
 * @param {Element} group - Element holding the button and its panel.
 * @param {boolean} isOpen
 */
function setGroupOpen(group, isOpen) {
  group.classList.toggle("is-open", isOpen);
  select("button", group).setAttribute("aria-expanded", isOpen);
}

/** Connects the drop-downs to mouse, touch and keyboard. */
function initDropDowns() {
  const groups = selectAll(".nav-group");

  const openOnly = (openGroup) => {
    groups.forEach((group) => setGroupOpen(group, group === openGroup));
  };
  const closeAll = () => openOnly(null);

  groups.forEach((group) => {
    const button = select("button", group);

    group.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        openOnly(group);
      }
    });
    group.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") {
        setGroupOpen(group, false);
      }
    });

    button.addEventListener("click", (event) => {
      // A mouse has already opened the panel by pointing at it, so closing it on
      // click would feel broken. Touch and keyboard need the click to do both.
      const isMouse = event.pointerType === "mouse";
      const isOpen = group.classList.contains("is-open");
      openOnly(isMouse || !isOpen ? group : null);
    });

    // Close when keyboard focus moves on to another part of the page.
    group.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !group.contains(event.relatedTarget)) {
        setGroupOpen(group, false);
      }
    });

    selectAll("a", group).forEach((link) => {
      link.addEventListener("click", closeAll);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    const openGroup = groups.find((group) => group.classList.contains("is-open"));
    if (openGroup?.contains(document.activeElement)) {
      // Focus would be lost inside the hidden panel, so return it to the button.
      select("button", openGroup).focus();
    }
    closeAll();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".nav-group")) {
      closeAll();
    }
  });
}

/** Connects the buttons that open and close the mobile menu. */
function initMobileMenu() {
  // A native <dialog> handles the Escape key and keyboard focus for us.
  const menu = select("#mobile-menu");

  select("#menu-open").addEventListener("click", () => menu.showModal());
  select("#menu-close").addEventListener("click", () => menu.close());
  selectAll("a", menu).forEach((link) => {
    link.addEventListener("click", () => menu.close());
  });
}

/** Starts the header navigation. */
export function initNavigation() {
  initDropDowns();
  initMobileMenu();
}
