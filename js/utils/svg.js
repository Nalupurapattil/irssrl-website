/**
 * @file Colours and markup shared by the SVG drawings.
 */

/** Accent red for drawings on dark backgrounds (brighter than the brand red). */
export const DIAGRAM_RED = "#ff4633";

/**
 * Creates an SVG text label in English and Italian.
 *
 * The Italian text goes in `data-it`, where language.js looks for it.
 *
 * @param {object} label
 * @param {number} label.x - Horizontal position.
 * @param {number} label.y - Baseline position.
 * @param {string} label.en - English text.
 * @param {string} label.it - Italian text.
 * @param {"start"|"middle"|"end"} [label.align="start"] - Alignment around x.
 * @returns {string} SVG markup.
 */
export function createLabel({ x, y, en, it, align = "start" }) {
  return `<text x="${x}" y="${y}" text-anchor="${align}" data-it="${it}">${en}</text>`;
}
