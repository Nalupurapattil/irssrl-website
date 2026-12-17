/**
 * @file Drawings shown on top of each road layer.
 *
 * Every drawing fills a flat 100 × 100 square. layer-slab.js tilts it onto the
 * slab, so nothing here needs to think about perspective.
 */

import { createRandomGenerator } from "../utils/math.js";
import { DIAGRAM_BLUE } from "../utils/svg.js";

/** Any fixed seed works. This one spreads the recycled pieces evenly. */
const RECYCLED_PIECES_SEED = 41;
const RECYCLED_PIECES_COUNT = 60;

/** Share of recycled pieces drawn blue. The others are dark stone. */
const BLUE_PIECE_SHARE = 0.6;

/** @returns {string} Dashed centre line and two edge lines. */
function drawLaneMarkings() {
  return `
    <path d="M50 0V14M50 27V46M50 59V78M50 91V100" stroke="#fff" stroke-width="3"/>
    <path d="M8 0V100M92 0V100" stroke="#fff" stroke-width="2"/>`;
}

/** @returns {string} One continuous fibre-optic cable with sensor points on it. */
function drawFibreSensors() {
  const cableRuns = [12, 24, 36, 48, 60, 72, 84];
  const sensorPositions = [20, 40, 60, 80];

  const sensors = cableRuns.flatMap((x, runIndex) =>
    sensorPositions.map((y) => {
      // Shift every second run so the sensors do not line up in rows.
      const shiftedY = y + (runIndex % 2) * 6;
      return `<circle cx="${x}" cy="${shiftedY}" r="1.9" fill="#fff"/>`;
    }),
  );

  return `
    <path d="M12 100V14a6 6 0 0 1 12 0V86a6 6 0 0 0 12 0V14a6 6 0 0 1 12 0V86a6 6 0 0 0 12 0V14a6 6 0 0 1 12 0V86a6 6 0 0 0 12 0V0"
      fill="none" stroke="${DIAGRAM_BLUE}" stroke-width="1.5"/>
    ${sensors.join("")}`;
}

/** @returns {string} Scattered pieces of reclaimed asphalt. */
function drawRecycledPieces() {
  const random = createRandomGenerator(RECYCLED_PIECES_SEED);
  const cornersPerPiece = 6;
  const radiansPerCorner = 1.047; // 60 degrees: six corners make a full turn.

  const drawPiece = () => {
    const centreX = 5 + random() * 90;
    const centreY = 5 + random() * 90;
    const radius = 1.6 + random() * 2.8;

    const corners = Array.from({ length: cornersPerPiece }, (_, corner) => {
      const angle = corner * radiansPerCorner;
      // Uneven corners make the pieces look like broken stone.
      const distance = radius * (0.7 + random() * 0.5);
      const x = (centreX + Math.cos(angle) * distance).toFixed(1);
      const y = (centreY + Math.sin(angle) * distance).toFixed(1);
      return `${x} ${y}`;
    });
    const color = random() > 1 - BLUE_PIECE_SHARE ? DIAGRAM_BLUE : "#101113";
    return `<path d="M${corners.join("L")}Z" fill="${color}"/>`;
  };

  return Array.from({ length: RECYCLED_PIECES_COUNT }, drawPiece).join("");
}

/** @returns {string} Reinforcing geogrid: evenly spaced crossing lines. */
function drawGeogrid() {
  const lineCount = 8;
  const spacing = 11.1; // Nine equal cells across 100 units.

  const lines = Array.from({ length: lineCount }, (_, index) => {
    const position = (index + 1) * spacing;
    return `M${position} 0V100M0 ${position}H100`;
  });
  return `<path d="${lines.join("")}" stroke="${DIAGRAM_BLUE}" stroke-width="1.3" fill="none"/>`;
}

/** @returns {string} Dashed rings suggesting load spreading into the ground. */
function drawLoadRings() {
  const radii = [40, 26, 12];
  const rings = radii.map(
    (r) => `M50 50m-${r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0`,
  );
  return `<path d="${rings.join("")}" fill="none" stroke="#fff" stroke-width="1.1" stroke-dasharray="3 2"/>`;
}

export {
  drawFibreSensors,
  drawGeogrid,
  drawLaneMarkings,
  drawLoadRings,
  drawRecycledPieces,
};
