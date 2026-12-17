/**
 * @file Starts the four animated diagrams in "The technology, at work".
 *
 * Each diagram module exports a function that draws its still parts into an
 * <svg> and returns `draw(seconds)`, which positions the moving parts. This file
 * runs the clocks, so a diagram never needs to know about timing or scrolling.
 */

import { prefersReducedMotion, select } from "../utils/dom.js";
import { createCompactionDiagram } from "./compaction-diagram.js";
import { createHeatDiagram } from "./heat-diagram.js";
import { createLoadDiagram } from "./load-diagram.js";
import { createRecyclingDiagram } from "./recycling-diagram.js";

/**
 * Longest step, in seconds. Stops an animation jumping ahead after the browser
 * pauses, for example when the visitor returns from another tab.
 */
const MAX_STEP_SECONDS = 0.05;

/** `startSeconds` picks a first frame that already explains the diagram. */
const DIAGRAMS = [
  { selector: "#diagram-load svg", create: createLoadDiagram, startSeconds: 2 },
  { selector: "#diagram-heat svg", create: createHeatDiagram, startSeconds: 1 },
  { selector: "#diagram-recycling svg", create: createRecyclingDiagram, startSeconds: 0 },
  { selector: "#diagram-compaction svg", create: createCompactionDiagram, startSeconds: 8.2 },
];

/**
 * Runs a diagram while it is on the screen and pauses it otherwise, which saves
 * battery and keeps the rest of the page smooth.
 *
 * @param {SVGSVGElement} svg
 * @param {(seconds: number) => void} draw
 * @param {number} startSeconds
 */
function animateWhileVisible(svg, draw, startSeconds) {
  let elapsedSeconds = startSeconds;
  let previousTime = 0;
  let isVisible = false;

  const step = (currentTime) => {
    if (!isVisible) {
      return;
    }
    const secondsSinceLastFrame = (currentTime - previousTime) / 1000;
    elapsedSeconds += Math.min(MAX_STEP_SECONDS, secondsSinceLastFrame);
    previousTime = currentTime;
    draw(elapsedSeconds);
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(([entry]) => {
    const wasVisible = isVisible;
    isVisible = entry.isIntersecting;
    // Only start when becoming visible, so two loops never run together.
    if (isVisible && !wasVisible) {
      previousTime = performance.now();
      requestAnimationFrame(step);
    }
  });
  observer.observe(svg);
}

/** Draws every diagram and, unless the viewer prefers less motion, animates it. */
export function initDiagrams() {
  DIAGRAMS.forEach(({ selector, create, startSeconds }) => {
    const svg = select(selector);
    const draw = create(svg);

    draw(startSeconds);
    if (!prefersReducedMotion) {
      animateWhileVisible(svg, draw, startSeconds);
    }
  });
}
