/**
 * @file Colours and markup shared by the SVG drawings.
 */

/** Main colour for drawings on dark backgrounds: a lighter shade of the logo blue. */
export const DIAGRAM_BLUE = "#5b8aff";

/** Marks heat and weak ground, where blue would give the wrong meaning. */
export const DIAGRAM_AMBER = "#f0b03f";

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
