/**
 * @file Diagram: old asphalt travels round a loop from milling to crushing,
 * mixing and paving.
 */

import { select, selectAll } from "../utils/dom.js";
import { createProjection, createRoundedBox } from "../utils/isometric.js";
import { createLabel, DIAGRAM_BLUE } from "../utils/svg.js";

const PIECE_COUNT = 16;
const TRAVEL_SPEED = 34; // Drawing units per second.
const SPIN_SPEED = 25; // Degrees per second.
const SPIN_OFFSET = 47; // Starting angle between pieces, so they look different.

const STATION_HEIGHT = 20;
const STATION_HALF_SIZE = 0.1; // On the unit square used by the projection.

/** Centres of the four work stations, on the unit square. */
const STATIONS = [
  { u: 0.12, v: 0.5 },
  { u: 0.5, v: 0.12 },
  { u: 0.88, v: 0.5 },
  { u: 0.5, v: 0.88 },
];

/** Station names, in the direction of travel starting from milling. */
const STATION_LABELS = [
  { x: 112, y: 220, en: "Mill", it: "Fresa", align: "end" },
  { x: 112, y: 84, en: "Crush", it: "Frantuma", align: "end" },
  { x: 308, y: 84, en: "Mix", it: "Mescola" },
  { x: 308, y: 220, en: "Pave", it: "Stendi" },
];

/**
 * Creates the diagram.
 *
 * @param {SVGSVGElement} svg - Empty element to draw into.
 * @returns {(seconds: number) => void} Draws the diagram at a moment in time.
 */
export function createRecyclingDiagram(svg) {
  const project = createProjection(150, 78, 60, 62);

  /** Creates a box set in from the edges of the unit square. */
  const createInsetBox = (inset, height, radius) =>
    createRoundedBox(project, height, {
      u0: inset,
      v0: inset,
      u1: 1 - inset,
      v1: 1 - inset,
      radius,
    });

  const platform = createInsetBox(0.02, 14, 0.22);
  const conveyor = createInsetBox(0.12, 0, 0.16);
  const opening = createInsetBox(0.25, 14, 0.1);

  const pieces = Array.from({ length: PIECE_COUNT }, (_, index) => {
    // Every third piece is new stone (white); the others are reclaimed asphalt.
    const color = index % 3 === 0 ? "#fff" : DIAGRAM_BLUE;
    return `<path d="M-6 -1L-1 -6L6 -3L5 3L-2 5Z" fill="${color}"/>`;
  });

  const stations = STATIONS.map(({ u, v }) => {
    const shape = createRoundedBox(project, STATION_HEIGHT, {
      u0: u - STATION_HALF_SIZE,
      v0: v - STATION_HALF_SIZE,
      u1: u + STATION_HALF_SIZE,
      v1: v + STATION_HALF_SIZE,
      radius: 0.05,
    });
    // Raised by its own height so the base rests on the platform.
    return `
      <g transform="translate(0 ${-STATION_HEIGHT})">
        <path d="${shape.side}" fill="#a9adb3"/>
        <path d="${shape.top}" fill="#f1f2f3"/>
      </g>`;
  });

  svg.innerHTML = `
    <path d="${platform.side}" fill="#3c4045"/>
    <path d="${platform.top}" fill="#2a2d31" stroke="#5a5e64"/>
    <path d="${opening.top}" fill="#17181b" stroke="#4a4d52"/>
    <path class="conveyor" d="${conveyor.top}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 7"/>
    <g class="pieces">${pieces.join("")}</g>
    ${stations.join("")}
    ${STATION_LABELS.map(createLabel).join("")}`;

  const conveyorPath = select(".conveyor", svg);
  const conveyorLength = conveyorPath.getTotalLength();
  const pieceElements = selectAll(".pieces path", svg);

  return (seconds) => {
    pieceElements.forEach((piece, index) => {
      const startDistance = (index / PIECE_COUNT) * conveyorLength;
      const distance = (startDistance + seconds * TRAVEL_SPEED) % conveyorLength;
      const { x, y } = conveyorPath.getPointAtLength(distance);
      const angle = Math.floor((index * SPIN_OFFSET + seconds * SPIN_SPEED) % 360);

      piece.setAttribute(
        "transform",
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle})`,
      );
    });
  };
}
