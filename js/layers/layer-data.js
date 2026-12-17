/**
 * @file The five road layers, from the surface down.
 *
 * Names, thicknesses and descriptions are in index.html, so they can be edited
 * without touching code. Both lists must keep the same order.
 */

import {
  drawFibreSensors,
  drawGeogrid,
  drawLaneMarkings,
  drawLoadRings,
  drawRecycledPieces,
} from "./layer-artwork.js";

/**
 * @typedef {object} RoadLayer
 * @property {number} height - Drawn thickness, in drawing units. Chosen to look
 *   right, not to scale.
 * @property {string} texture - Photo of the material.
 * @property {() => string} drawArtwork - Creates the drawing on top.
 * @property {boolean} [isArtworkAlwaysVisible] - Show the drawing even when the
 *   layer is not active.
 */

/** @type {RoadLayer[]} */
export const ROAD_LAYERS = [
  {
    height: 18,
    texture: "img/layer-wearing-course.webp",
    drawArtwork: drawLaneMarkings,
    // Without its markings the top slab would not read as a road.
    isArtworkAlwaysVisible: true,
  },
  {
    height: 28,
    texture: "img/layer-binder-course.webp",
    drawArtwork: drawFibreSensors,
  },
  {
    height: 42,
    texture: "img/layer-base-course.webp",
    drawArtwork: drawRecycledPieces,
  },
  {
    height: 58,
    texture: "img/layer-sub-base.webp",
    drawArtwork: drawGeogrid,
  },
  {
    height: 72,
    texture: "img/layer-subgrade.webp",
    drawArtwork: drawLoadRings,
  },
];
