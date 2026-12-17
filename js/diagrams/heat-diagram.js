/**
 * @file Diagram: production temperature of hot mix compared with warm mix.
 *
 * 160 °C and 130 °C are typical example values. The caption gives the usual
 * range of 20–40 °C difference.
 */

import { selectAll } from "../utils/dom.js";
import { createProjection, createRoundedBox } from "../utils/isometric.js";
import { createLabel, DIAGRAM_AMBER } from "../utils/svg.js";

/** Column height per degree. Shared, so the columns stay in true proportion. */
const UNITS_PER_DEGREE = 0.98;

const COLUMN_HALF_WIDTH = 54;
const COLUMN_HALF_DEPTH = 21;
const COLUMN_CORNER_RADIUS = 0.16;
const COLUMN_BASE_Y = 232;

const STEAM_RISE = 34; // Distance each wisp climbs before it fades.
const STEAM_SPEED = 0.32; // Climbs per second.
const STEAM_DELAY = 0.29; // Offset between wisps, so they do not move together.

/** Hot mix gives off more and denser steam than warm mix. */
const STEAM_WISPS = [
  { x: 96, startY: 88, opacity: 0.6 },
  { x: 114, startY: 88, opacity: 0.6 },
  { x: 132, startY: 88, opacity: 0.6 },
  { x: 284, startY: 118, opacity: 0.25 },
];

/**
 * Draws one temperature column.
 *
 * @param {object} column
 * @param {number} column.x - Left edge.
 * @param {number} column.degrees - Temperature in °C.
 * @param {string} column.topColor
 * @param {string} column.sideColor
 * @returns {string} SVG markup.
 */
function drawColumn({ x, degrees, topColor, sideColor }) {
  const height = degrees * UNITS_PER_DEGREE;
  const project = createProjection(
    COLUMN_HALF_WIDTH,
    COLUMN_HALF_DEPTH,
    x,
    COLUMN_BASE_Y - height,
  );
  const shape = createRoundedBox(project, height, { radius: COLUMN_CORNER_RADIUS });

  return `
    <path d="${shape.side}" fill="${sideColor}"/>
    <path d="${shape.side}" fill="url(#column-shade)"/>
    <path d="${shape.top}" fill="${topColor}"/>`;
}

/**
 * Creates the diagram.
 *
 * @param {SVGSVGElement} svg - Empty element to draw into.
 * @returns {(seconds: number) => void} Draws the diagram at a moment in time.
 */
export function createHeatDiagram(svg) {
  const steam = STEAM_WISPS.map(({ x }) => `<path d="M${x} 0c-8 -9 8 -16 0 -26"/>`);
  const valueStyle = "font-size:27px;font-weight:800";

  svg.innerHTML = `
    <defs>
      <linearGradient id="column-shade">
        <stop stop-color="#000" stop-opacity=".35"/>
        <stop offset=".44" stop-color="#000" stop-opacity=".08"/>
        <stop offset=".5" stop-color="#fff" stop-opacity=".35"/>
        <stop offset=".56" stop-color="#000" stop-opacity=".25"/>
        <stop offset="1" stop-color="#000" stop-opacity=".5"/>
      </linearGradient>
    </defs>
    <g class="steam" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">${steam.join("")}</g>
    ${drawColumn({ x: 60, degrees: 160, topColor: "#ffd58a", sideColor: DIAGRAM_AMBER })}
    ${drawColumn({ x: 230, degrees: 130, topColor: "#fff", sideColor: "#a9adb3" })}
    <text x="114" y="165" text-anchor="middle" style="fill:#131416;${valueStyle}">160 °C</text>
    <text x="284" y="180" text-anchor="middle" style="fill:#131416;${valueStyle}">130 °C</text>
    ${createLabel({ x: 114, y: 291, en: "Hot mix", it: "A caldo", align: "middle" })}
    ${createLabel({ x: 284, y: 291, en: "Warm mix", it: "A tiepido", align: "middle" })}
    <path d="M346 75.2V104.6M340 75.2H352M340 104.6H352" stroke="#fff" stroke-width="1.5"/>
    <text x="360" y="95" style="fill:#fff">−30 °C</text>`;

  const wisps = selectAll(".steam path", svg);

  return (seconds) => {
    wisps.forEach((wisp, index) => {
      const { startY, opacity } = STEAM_WISPS[index];
      const progress = (seconds * STEAM_SPEED + index * STEAM_DELAY) % 1;
      const y = startY - progress * STEAM_RISE;

      wisp.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
      // The sine curve fades each wisp in at the bottom and out at the top.
      wisp.style.opacity = (Math.sin(progress * Math.PI) * opacity).toFixed(2);
    });
  };
}
