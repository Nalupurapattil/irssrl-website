/**
 * @file Full-screen menu used on small screens.
 */

import { select, selectAll } from "./utils/dom.js";

/** Connects the buttons that open and close the mobile menu. */
export function initNavigation() {
  // A native <dialog> handles the Escape key and keyboard focus for us.
  const menu = select("#mobile-menu");

  select("#menu-open").addEventListener("click", () => menu.showModal());
  select("#menu-close").addEventListener("click", () => menu.close());
  selectAll("a", menu).forEach((link) => {
    link.addEventListener("click", () => menu.close());
  });
}
