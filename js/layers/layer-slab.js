/**
 * @file Draws one road layer as a rounded slab covered with a material photo.
 */

import { createProjection, createRoundedBox } from "../utils/isometric.js";

/** Half the slab's width and half its top surface's height, in drawing units. */
export const SLAB_HALF_WIDTH = 250;
export const SLAB_HALF_HEIGHT = 95;

const ARTWORK_SIZE = 100;

/**
 * Places the material photo on a surface.
 *
 * @param {string} texture - Photo address.
 * @param {number[]} matrix - SVG transform mapping a 1 × 1 square to the surface.
 * @returns {string} SVG markup.
 */
function drawTexture(texture, matrix) {
  return `<image href="${texture}" width="1" height="1" preserveAspectRatio="none" transform="matrix(${matrix})"/>`;
}

/**
 * Creates the shading that makes the slab look solid: dark at the sides, with a
 * highlight on the corner nearest the viewer.
 *
 * @param {number} index - Layer number, used to keep ids unique on the page.
 * @returns {string} SVG gradient definitions.
 */
function createShading(index) {
  return `
    <linearGradient id="slab-side-shade-${index}">
      <stop stop-color="#0b0c0d" stop-opacity=".8"/>
      <stop offset=".06" stop-color="#0b0c0d" stop-opacity=".35"/>
      <stop offset=".43" stop-color="#0b0c0d" stop-opacity=".3"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".28"/>
      <stop offset=".57" stop-color="#0b0c0d" stop-opacity=".55"/>
      <stop offset=".94" stop-color="#0b0c0d" stop-opacity=".62"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".12"/>
    </linearGradient>
    <linearGradient id="slab-top-shade-${index}" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".2"/>
    </linearGradient>`;
}

/**
 * Creates the element for one slab.
 *
 * @param {import("./layer-data.js").RoadLayer} layer
 * @param {number} index - Position from the top, starting at 0.
 * @param {number} layerCount - Total number of layers.
 * @returns {HTMLDivElement}
 */
export function createSlab(layer, index, layerCount) {
  const halfWidth = SLAB_HALF_WIDTH;
  const halfHeight = SLAB_HALF_HEIGHT;
  const shape = createRoundedBox(
    createProjection(halfWidth, halfHeight),
    layer.height,
  );

  // Each matrix maps the square photo to one surface: left wall, right wall, top.
  const leftWall = [halfWidth, halfHeight, 0, halfWidth, 0, halfHeight];
  const rightWall = [halfWidth, -halfHeight, 0, halfWidth, halfWidth, 2 * halfHeight];
  const topSurface = [halfWidth, halfHeight, -halfWidth, halfHeight, halfWidth, 0];
  const artworkMatrix = [
    ...topSurface.slice(0, 4).map((value) => value / ARTWORK_SIZE),
    halfWidth,
    0,
  ];
  const artworkClass = layer.isArtworkAlwaysVisible
    ? "slab-artwork slab-artwork-permanent"
    : "slab-artwork";

  const slab = document.createElement("div");
  slab.className = "road-slab";
  // Upper layers must cover the ones below them.
  slab.style.zIndex = layerCount - index;
  slab.innerHTML = `
    <svg viewBox="0 0 ${2 * halfWidth} ${2 * halfHeight + layer.height}" aria-hidden="true">
      <defs>
        <clipPath id="slab-top-${index}"><path d="${shape.top}"/></clipPath>
        <clipPath id="slab-side-${index}"><path d="${shape.side}"/></clipPath>
        ${createShading(index)}
      </defs>

      <path d="${shape.side}" fill="#4b4f54"/>
      <g clip-path="url(#slab-side-${index})">
        <g class="slab-texture">
          ${drawTexture(layer.texture, leftWall)}
          ${drawTexture(layer.texture, rightWall)}
        </g>
      </g>
      <path d="${shape.side}" fill="url(#slab-side-shade-${index})"/>

      <path d="${shape.top}" fill="#2b2e32"/>
      <g clip-path="url(#slab-top-${index})">
        <g class="slab-texture">${drawTexture(layer.texture, topSurface)}</g>
        <path d="${shape.top}" fill="url(#slab-top-shade-${index})"/>
        <g class="${artworkClass}" transform="matrix(${artworkMatrix})">${layer.drawArtwork()}</g>
      </g>
      <path class="slab-outline" d="${shape.top}" fill="none" stroke="#fff" stroke-width="1.2"/>
    </svg>`;
  return slab;
}
