/**
 * @file Geometry for the 3D-looking drawings.
 *
 * Shapes are described on a flat unit square, where `u` and `v` run from 0 to 1,
 * and then projected to the screen as a diamond:
 *
 *            (0,0)
 *           /     \
 *      (0,1)       (1,0)
 *           \     /
 *            (1,1)   <- corner nearest the viewer
 *
 * @typedef {[number, number]} Point Screen position as [x, y].
 * @typedef {(u: number, v: number) => Point} Projection
 */

/** Straight segments used to draw each rounded corner. */
const SEGMENTS_PER_CORNER = 8;

/** Default corner radius, as a share of the unit square. */
const DEFAULT_CORNER_RADIUS = 0.09;

/**
 * Creates the function that places unit-square positions on the screen.
 *
 * @param {number} halfWidth - Half the diamond's width.
 * @param {number} halfHeight - Half the diamond's height.
 * @param {number} [offsetX=0] - Left edge of the diamond.
 * @param {number} [offsetY=0] - Top edge of the diamond.
 * @returns {Projection} Converts (u, v) to a screen point.
 */
export function createProjection(halfWidth, halfHeight, offsetX = 0, offsetY = 0) {
  return (u, v) => [
    offsetX + halfWidth + (u - v) * halfWidth,
    offsetY + (u + v) * halfHeight,
  ];
}

/**
 * Writes points as the middle part of an SVG path, joined by straight lines.
 *
 * @param {Point[]} points - Points in drawing order.
 * @returns {string} For example "0.0 1.0L2.0 3.0".
 */
export function toPathPoints(points) {
  return points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
}

/**
 * Lists the outline of a rounded rectangle, clockwise on the screen.
 *
 * @param {Projection} project - Converts (u, v) to a screen point.
 * @param {{u0: number, v0: number, u1: number, v1: number}} area - Rectangle.
 * @param {number} radius - Corner radius on the unit square.
 * @returns {Point[]} Outline points.
 */
function createRoundedOutline(project, { u0, v0, u1, v1 }, radius) {
  const corners = [
    { u: u1 - radius, v: v0 + radius, startDegrees: -90 },
    { u: u1 - radius, v: v1 - radius, startDegrees: 0 },
    { u: u0 + radius, v: v1 - radius, startDegrees: 90 },
    { u: u0 + radius, v: v0 + radius, startDegrees: 180 },
  ];
  const degreesPerSegment = 90 / SEGMENTS_PER_CORNER;
  const outline = [];

  corners.forEach(({ u, v, startDegrees }) => {
    for (let segment = 0; segment <= SEGMENTS_PER_CORNER; segment++) {
      const degrees = startDegrees + segment * degreesPerSegment;
      const radians = (degrees * Math.PI) / 180;
      outline.push(
        project(u + Math.cos(radians) * radius, v + Math.sin(radians) * radius),
      );
    }
  });
  return outline;
}

/**
 * Picks the part of an outline that faces the viewer: the lower edge, from the
 * rightmost point round to the leftmost.
 *
 * @param {Point[]} outline - Clockwise outline.
 * @returns {Point[]} Points of the lower edge.
 */
function getFrontEdge(outline) {
  const xValues = outline.map(([x]) => x);
  const leftmost = xValues.indexOf(Math.min(...xValues));
  const frontEdge = [];

  let index = xValues.indexOf(Math.max(...xValues));
  while (index !== leftmost) {
    frontEdge.push(outline[index]);
    // The outline is a loop, so continue from the start after the last point.
    index = (index + 1) % outline.length;
  }
  frontEdge.push(outline[leftmost]);
  return frontEdge;
}

/**
 * Builds the two visible surfaces of a box with rounded corners.
 *
 * @param {Projection} project - Converts (u, v) to a screen point.
 * @param {number} height - Height of the side wall on the screen.
 * @param {object} [options]
 * @param {number} [options.u0=0] - Start along u.
 * @param {number} [options.v0=0] - Start along v.
 * @param {number} [options.u1=1] - End along u.
 * @param {number} [options.v1=1] - End along v.
 * @param {number} [options.radius] - Corner radius on the unit square.
 * @returns {{top: string, side: string}} SVG path data for each surface.
 */
export function createRoundedBox(project, height, options = {}) {
  const { u0 = 0, v0 = 0, u1 = 1, v1 = 1, radius = DEFAULT_CORNER_RADIUS } = options;
  const outline = createRoundedOutline(project, { u0, v0, u1, v1 }, radius);
  const frontEdge = getFrontEdge(outline);

  // The wall runs along the front edge, then back along the same edge lower down.
  const bottomEdge = [...frontEdge].reverse().map(([x, y]) => [x, y + height]);

  return {
    top: `M${toPathPoints(outline)}Z`,
    side: `M${toPathPoints(frontEdge)}L${toPathPoints(bottomEdge)}Z`,
  };
}
