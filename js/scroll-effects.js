/**
 * @file Small effects tied to scrolling: the header background, the hero photo
 * and the road line in the "How a job runs" section.
 */

import { prefersReducedMotion, select } from "./utils/dom.js";
import { onPageFrame } from "./utils/frame-loop.js";
import { clamp } from "./utils/math.js";

/** Approximate header height in pixels. */
const HEADER_HEIGHT = 64;

/** How far the hero photo lags behind the scroll (0 = not at all). */
const HERO_DRIFT = 0.18;

/** Extra zoom gained by the hero photo over one screen of scrolling. */
const HERO_ZOOM = 0.07;

/** Where the road line starts being painted, as a share of the screen height. */
const LINE_START = 0.96;

/** Scroll distance needed to finish the line, as a share of the screen height. */
const LINE_DISTANCE = 0.55;

/** Starts the scroll effects. */
export function initScrollEffects() {
  const header = select(".site-header");
  const hero = select(".hero");
  const heroImage = select(".hero img");
  const processLine = select(".process-line");

  const updateHeader = () => {
    // The see-through header only suits the photo, so turn it solid white after it.
    const isPastHero = window.scrollY > hero.offsetHeight - HEADER_HEIGHT;
    header.classList.toggle("is-solid", isPastHero);
  };

  const updateHero = () => {
    if (window.scrollY >= hero.offsetHeight) {
      return;
    }
    const drift = window.scrollY * HERO_DRIFT;
    const scale = 1 + (window.scrollY / window.innerHeight) * HERO_ZOOM;
    heroImage.style.transform =
      `translate3d(0, ${drift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  };

  const updateProcessLine = () => {
    const screenHeight = window.innerHeight;
    const lineTop = processLine.getBoundingClientRect().top;
    const progress = clamp(
      (screenHeight * LINE_START - lineTop) / (screenHeight * LINE_DISTANCE),
    );
    processLine.style.setProperty("--progress", progress.toFixed(3));
  };

  onPageFrame(() => {
    updateHeader();
    if (!prefersReducedMotion) {
      updateHero();
      updateProcessLine();
    }
  });
}
