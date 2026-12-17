/**
 * @file Small helpers for finding elements and reading viewer preferences.
 */

/**
 * Finds the first element matching a selector.
 *
 * @param {string} selector - CSS selector.
 * @param {ParentNode} [parent=document] - Where to search.
 * @returns {Element|null} The element, or null when nothing matches.
 */
export function select(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Finds every element matching a selector.
 *
 * @param {string} selector - CSS selector.
 * @param {ParentNode} [parent=document] - Where to search.
 * @returns {Element[]} A real array, so `map` and `filter` are available.
 */
export function selectAll(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

/**
 * True when the viewer has asked their device to limit animation. Features show
 * a complete still picture instead of moving when this is set.
 *
 * @type {boolean}
 */
export const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
