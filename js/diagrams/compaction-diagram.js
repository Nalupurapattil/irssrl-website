/**
 * @file Diagram: a roller crosses a grid of ground. Each pass makes the cells
 * firmer, and the roller goes back over the weak spot until it is firm too.
 *
 * The stiffness values are an illustration of the principle, not measured data.
 */

import { selectAll } from "../utils/dom.js";
import { toPathPoints } from "../utils/isometric.js";
import { clamp, mixColors } from "../utils/math.js";
import { createLabel, DIAGRAM_AMBER, DIAGRAM_BLUE } from "../utils/svg.js";

const COLUMNS = 12;
const ROWS = 6;

/** The roller is two cells wide, so six rows make three lanes. */
const ROWS_PER_LANE = 2;

const CELL_MARGIN = 0.06; // Space round each cell, as a share of its size.
const GROUND_THICKNESS = 16;

/**
 * Lane followed on each pass. Every lane is rolled twice, then the roller goes
 * back over the middle lanes, where the weak spot is.
 */
const PASSES = [0, 1, 2, 0, 1, 2, 1, 1, 0];
const SECONDS_PER_PASS = 1.7;
const PAUSE_SECONDS = 2; // Time to see the finished map before it restarts.

/** Centre and size of the weak spot, in cells. */
const WEAK_SPOT = { column: 7, row: 2.6, rowStretch: 1.3, radius: 3 };

const PASSES_FOR_NORMAL_GROUND = 2;
const EXTRA_PASSES_FOR_WEAK_GROUND = 2.2;

/** Cell colours from untouched to firm, as [red, green, blue]. */
const UNTOUCHED_COLOR = [92, 62, 52];
const WEAK_COLOR = [240, 176, 63];
const FIRM_COLOR = [91, 138, 255];

/** Lines that form the roller drum: shadow, body, light side and highlight. */
const DRUM_LINES = [
  { color: "#000", opacity: 0.45, width: 20, offsetY: 2 },
  { color: "#8b9096", opacity: 1, width: 25, offsetY: -11 },
  { color: "#e9ebed", opacity: 1, width: 12, offsetY: -15 },
  { color: "#fff", opacity: 1, width: 3, offsetY: -19 },
];

/**
 * Converts a grid position to a screen position.
 *
 * @param {number} column - 0 to COLUMNS.
 * @param {number} row - 0 to ROWS.
 * @returns {import("../utils/isometric.js").Point}
 */
function projectGround(column, row) {
  const alongColumns = column / COLUMNS;
  const alongRows = row / ROWS;
  return [
    246 + alongColumns * 340 - alongRows * 190,
    46 + alongColumns * 130 + alongRows * 78,
  ];
}

/**
 * Says how weak the ground is in one cell.
 *
 * @param {number} column
 * @param {number} row
 * @returns {number} 1 at the centre of the weak spot, 0 on normal ground.
 */
function getWeakness(column, row) {
  const distance = Math.hypot(
    column - WEAK_SPOT.column,
    (row - WEAK_SPOT.row) * WEAK_SPOT.rowStretch,
  );
  return clamp(1 - distance / WEAK_SPOT.radius);
}

/** @returns {Array<{column: number, row: number, weakness: number}>} All cells. */
function createCells() {
  const cells = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      cells.push({ column, row, weakness: getWeakness(column, row) });
    }
  }
  return cells;
}

/** @returns {string} Path data for one cell. */
function getCellPath({ column, row }) {
  const start = CELL_MARGIN;
  const end = 1 - CELL_MARGIN;
  const corners = [
    projectGround(column + start, row + start),
    projectGround(column + end, row + start),
    projectGround(column + end, row + end),
    projectGround(column + start, row + end),
  ];
  return `M${toPathPoints(corners)}Z`;
}

/** @returns {string} Path data for the visible front edge of the ground. */
function getGroundEdgePath() {
  const edge = [
    projectGround(0, ROWS),
    projectGround(COLUMNS, ROWS),
    projectGround(COLUMNS, 0),
  ];
  const lowerEdge = [...edge].reverse().map(([x, y]) => [x, y + GROUND_THICKNESS]);
  return `M${toPathPoints([...edge, ...lowerEdge])}Z`;
}

/**
 * Finds where the roller is.
 *
 * @param {number} seconds
 * @returns {{passIndex: number, isReturning: boolean, column: number}}
 */
function getRollerPosition(seconds) {
  const cycleSeconds = PASSES.length * SECONDS_PER_PASS + PAUSE_SECONDS;
  const completedPasses = (seconds % cycleSeconds) / SECONDS_PER_PASS;
  const passIndex = Math.min(PASSES.length - 1, Math.floor(completedPasses));
  const progress = clamp(completedPasses - passIndex);

  // The roller drives forwards, then backwards, like a real one.
  const isReturning = passIndex % 2 === 1;
  const column = (isReturning ? 1 - progress : progress) * COLUMNS;
  return { passIndex, isReturning, column };
}

/**
 * Counts how many times the roller has crossed a cell.
 *
 * @param {{column: number, row: number}} cell
 * @param {ReturnType<typeof getRollerPosition>} roller
 * @returns {number}
 */
function countPasses(cell, roller) {
  const cellLane = Math.floor(cell.row / ROWS_PER_LANE);
  const cellCentre = cell.column + 0.5;

  return PASSES.filter((lane, index) => {
    if (lane !== cellLane || index > roller.passIndex) {
      return false;
    }
    if (index < roller.passIndex) {
      return true;
    }
    return roller.isReturning
      ? cellCentre > roller.column
      : cellCentre < roller.column;
  }).length;
}

/**
 * Chooses a cell's colour: ground, then amber while weak, then blue when firm.
 *
 * @param {number} passes - Times the roller has crossed the cell.
 * @param {number} weakness - 0 to 1.
 * @returns {string} CSS colour.
 */
function getCellColor(passes, weakness) {
  const passesNeeded =
    PASSES_FOR_NORMAL_GROUND + weakness * EXTRA_PASSES_FOR_WEAK_GROUND;
  const firmness = clamp(passes / passesNeeded);

  if (firmness < 0.5) {
    // Weak ground already shows some amber before the roller reaches it.
    const amberAmount = clamp(firmness * 2 + weakness * 0.8);
    return `rgb(${mixColors(UNTOUCHED_COLOR, WEAK_COLOR, amberAmount)})`;
  }
  return `rgb(${mixColors(WEAK_COLOR, FIRM_COLOR, firmness * 2 - 1)})`;
}

/**
 * Creates the diagram.
 *
 * @param {SVGSVGElement} svg - Empty element to draw into.
 * @returns {(seconds: number) => void} Draws the diagram at a moment in time.
 */
export function createCompactionDiagram(svg) {
  const cells = createCells();
  const cellShapes = cells.map(
    (cell) => `<path class="ground-cell" d="${getCellPath(cell)}"/>`,
  );
  const drumShapes = DRUM_LINES.map(
    ({ color, opacity, width }) =>
      `<path stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}"/>`,
  );

  svg.innerHTML = `
    <path d="${getGroundEdgePath()}" fill="#3a2c27"/>
    ${cellShapes.join("")}
    <g class="drum" stroke-linecap="round">${drumShapes.join("")}</g>
    <path d="M22 34h16v16h-16z" fill="${DIAGRAM_AMBER}"/>
    ${createLabel({ x: 46, y: 47, en: "Weak", it: "Debole" })}
    <path d="M22 60h16v16h-16z" fill="${DIAGRAM_BLUE}"/>
    ${createLabel({ x: 46, y: 73, en: "Firm", it: "Compatto" })}`;

  const cellElements = selectAll(".ground-cell", svg);
  const drumElements = selectAll(".drum path", svg);

  return (seconds) => {
    const roller = getRollerPosition(seconds);

    cells.forEach((cell, index) => {
      const color = getCellColor(countPasses(cell, roller), cell.weakness);
      cellElements[index].setAttribute("fill", color);
    });

    // The drum lies across its lane, slightly in from both edges.
    const firstRow = PASSES[roller.passIndex] * ROWS_PER_LANE;
    const [startX, startY] = projectGround(roller.column, firstRow + 0.25);
    const [endX, endY] = projectGround(roller.column, firstRow + 1.75);

    drumElements.forEach((line, index) => {
      const { offsetY } = DRUM_LINES[index];
      const points = toPathPoints([
        [startX, startY + offsetY],
        [endX, endY + offsetY],
      ]);
      line.setAttribute("d", `M${points}`);
    });
  };
}
