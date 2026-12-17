/**
 * @file "The future road, layer by layer": opens the road as the visitor scrolls.
 *
 * The section is much taller than the screen and its content stays pinned, so
 * scrolling through it works as a timeline:
 *
 *   enter: slabs move apart -> each layer is shown in turn -> slabs close: leave
 */

import { onLanguageChange } from "../language.js";
import { prefersReducedMotion, select, selectAll } from "../utils/dom.js";
import { onPageFrame, requestUpdate } from "../utils/frame-loop.js";
import { clamp, easeInOut } from "../utils/math.js";
import { ROAD_LAYERS } from "./layer-data.js";
import { createSlab, SLAB_HALF_HEIGHT, SLAB_HALF_WIDTH } from "./layer-slab.js";

// --- Timeline, as shares of the section's scroll distance ---------------------

/** Scroll distance used to open the road. */
const OPENING_LENGTH = 0.14;

/** Opening starts this much early, so the road is already moving on arrival. */
const OPENING_HEAD_START = 0.1;

/** Where the road starts closing again. */
const CLOSING_START = 0.9;

/** Where the first layer's turn starts. */
const FIRST_LAYER_START = OPENING_LENGTH * 0.6;

/** Scroll distance given to each layer. */
const LAYER_LENGTH = (CLOSING_START - OPENING_LENGTH) / ROAD_LAYERS.length;

// --- Space between slabs, in drawing units ------------------------------------

/**
 * Space between slabs. The total is about the same in every state, so the whole
 * road never jumps up or down.
 */
const GAP = {
  /** Every gap while the top layer is active: nothing covers it. */
  even: 62,
  /** Above the active layer, so its surface can be seen. */
  aboveActive: 130,
  /** Below the active layer, leaving room for its two-line label. */
  belowActive: 66,
  /** Other gaps while the bottom layer is active. */
  bottomActive: 40,
  /** All other gaps. */
  closed: 27,
};

/** Share of the remaining distance covered on each frame while gaps change. */
const GAP_SPEED = 0.14;

/**
 * Share of the remaining distance covered on each frame while the road opens or
 * closes. Following the scroll with a slight delay hides the steps of a mouse
 * wheel, which are noticeable because the section is short.
 */
const OPENNESS_SPEED = 0.16;

/** Openness differences smaller than this are invisible. */
const OPENNESS_TOLERANCE = 0.001;

/** Differences smaller than this are invisible, so the movement can stop. */
const GAP_TOLERANCE = 0.3;

/**
 * Decides how wide a gap should be for the active layer.
 *
 * @param {number} gapIndex - Gap below the slab with this number.
 * @param {number} activeIndex - Active layer, starting at 0.
 * @returns {number} Target gap in drawing units.
 */
function getTargetGap(gapIndex, activeIndex) {
  if (activeIndex === 0) {
    return GAP.even;
  }
  if (gapIndex === activeIndex - 1) {
    return GAP.aboveActive;
  }
  if (gapIndex === activeIndex) {
    return GAP.belowActive;
  }
  const isBottomActive = activeIndex === ROAD_LAYERS.length - 1;
  return isBottomActive ? GAP.bottomActive : GAP.closed;
}

/**
 * Works out how far open the road is.
 *
 * @param {number} progress - Position in the section; below 0 before arrival.
 * @returns {number} 0 when closed, 1 when fully open.
 */
function getOpenness(progress) {
  if (prefersReducedMotion) {
    return 1;
  }
  const opening = clamp((progress + OPENING_HEAD_START) / OPENING_LENGTH);
  const closing = clamp((progress - CLOSING_START) / (1 - CLOSING_START));
  return easeInOut(opening) * (1 - easeInOut(closing));
}

/**
 * Creates the clickable label at the end of a slab's leader line.
 *
 * @param {HTMLLIElement} description - Text item holding the names.
 * @returns {HTMLButtonElement}
 */
function createLayerLabel(description) {
  const { nameEn, nameIt, thicknessEn, thicknessIt } = description.dataset;

  const name = document.createElement("span");
  name.textContent = nameEn;
  name.dataset.it = nameIt;

  const thickness = document.createElement("small");
  thickness.textContent = thicknessEn;
  thickness.dataset.it = thicknessIt;

  const label = document.createElement("button");
  label.className = "layer-label";
  label.append(name, thickness);
  return label;
}

/** Builds the road and connects it to scrolling. */
export function initLayersSection() {
  const section = select(".layers");
  const stage = select(".layers-stage");
  const scene = select(".layers-scene");
  const stack = select(".layers-stack");
  const descriptions = selectAll(".layers-text li");

  const slabs = ROAD_LAYERS.map((layer, index) =>
    createSlab(layer, index, ROAD_LAYERS.length),
  );
  const labels = descriptions.map(createLayerLabel);
  stack.append(...slabs, ...labels);

  let activeIndex = -1;
  let pixelsPerUnit = 1;
  let sceneHeight = 0;
  let openness = prefersReducedMotion ? 1 : 0;
  const gaps = ROAD_LAYERS.slice(1).map(() => GAP.even);

  /** Reads sizes that only change with the screen, not while scrolling. */
  const measure = () => {
    pixelsPerUnit = slabs[0].offsetWidth / (2 * SLAB_HALF_WIDTH);
    sceneHeight = scene.offsetHeight;
    requestUpdate();
  };

  /** @returns {number} Pixels of scrolling while the section stays pinned. */
  const getScrollDistance = () => section.offsetHeight - stage.offsetHeight;

  const activateLayer = (newIndex) => {
    if (newIndex === activeIndex) {
      return;
    }
    activeIndex = newIndex;
    [descriptions, slabs, labels].forEach((elements) => {
      elements.forEach((element, index) => {
        element.classList.toggle("is-active", index === activeIndex);
      });
    });
    labels.forEach((label, index) => {
      label.setAttribute("aria-pressed", index === activeIndex);
    });
  };

  /**
   * Moves every gap a step closer to its target.
   *
   * @returns {boolean} True while any gap is still moving.
   */
  const updateGaps = () => {
    let isMoving = false;
    gaps.forEach((gap, index) => {
      const target = getTargetGap(index, activeIndex);
      if (prefersReducedMotion) {
        gaps[index] = target;
        return;
      }
      gaps[index] = gap + (target - gap) * GAP_SPEED;
      if (Math.abs(target - gaps[index]) > GAP_TOLERANCE) {
        isMoving = true;
      }
    });
    return isMoving;
  };

  /**
   * Moves the road a step closer to how open it should be.
   *
   * @param {number} target - 0 when closed, 1 when fully open.
   * @returns {boolean} True while the road is still opening or closing.
   */
  const updateOpenness = (target) => {
    const difference = target - openness;
    if (prefersReducedMotion || Math.abs(difference) < OPENNESS_TOLERANCE) {
      openness = target;
      return false;
    }
    openness += difference * OPENNESS_SPEED;
    return true;
  };

  /** Places every slab and label for the current gaps and openness. */
  const positionSlabs = () => {
    const offsets = [];
    let stackHeight = 0;
    ROAD_LAYERS.forEach((layer, index) => {
      offsets.push(stackHeight);
      const gapBelow = gaps[index] ?? 0; // Nothing lies below the last slab.
      stackHeight += layer.height + gapBelow * openness;
    });

    const totalHeight = (stackHeight + 2 * SLAB_HALF_HEIGHT) * pixelsPerUnit;
    const firstSlabTop = (sceneHeight - totalHeight) / 2;

    ROAD_LAYERS.forEach((layer, index) => {
      const slabTop = firstSlabTop + offsets[index] * pixelsPerUnit;
      // Leader lines start halfway up the slab's right-hand corner.
      const labelTop =
        slabTop + (SLAB_HALF_HEIGHT + layer.height / 2) * pixelsPerUnit;

      slabs[index].style.transform = `translate3d(0, ${slabTop.toFixed(1)}px, 0)`;
      labels[index].style.transform = `translate3d(0, ${labelTop.toFixed(1)}px, 0)`;
      // Labels would overlap when the road is closed, so they fade in and out.
      labels[index].style.opacity = clamp(openness * 2 - 1);
      labels[index].style.pointerEvents = openness > 0.7 ? "" : "none";
    });
  };

  const update = () => {
    const bounds = section.getBoundingClientRect();
    const isOffScreen = bounds.top > window.innerHeight || bounds.bottom < 0;
    if (isOffScreen) {
      return false;
    }

    const progress = -bounds.top / getScrollDistance();
    const layerIndex = Math.floor((progress - FIRST_LAYER_START) / LAYER_LENGTH);
    activateLayer(clamp(layerIndex, 0, ROAD_LAYERS.length - 1));

    const areGapsMoving = updateGaps();
    const isRoadMoving = updateOpenness(getOpenness(progress));
    positionSlabs();
    return areGapsMoving || isRoadMoving;
  };

  /** Scrolls to the middle of a layer's turn. */
  const scrollToLayer = (index) => {
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const progress = FIRST_LAYER_START + LAYER_LENGTH * (index + 0.5);
    window.scrollTo({
      top: sectionTop + getScrollDistance() * progress,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  labels.forEach((label, index) => {
    label.addEventListener("click", () => scrollToLayer(index));
  });

  activateLayer(0);
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  onLanguageChange(measure);
  onPageFrame(update);
}
