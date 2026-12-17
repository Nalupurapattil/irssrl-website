/**
 * @file One shared animation frame for everything that follows the scroll.
 *
 * Scroll events can fire many times between screen updates. Running all the work
 * once per frame keeps scrolling smooth.
 */

/** @type {Array<() => boolean|void>} */
const frameCallbacks = [];

/** Identifier of the waiting frame, or 0 when none is waiting. */
let pendingFrame = 0;

/** Runs every callback, and continues while any of them is still moving. */
function runFrame() {
  pendingFrame = 0;
  const needsAnotherFrame = frameCallbacks
    .map((callback) => callback())
    .some((isMoving) => isMoving === true);

  if (needsAnotherFrame) {
    requestUpdate();
  }
}

/** Asks for an update on the next frame. Repeated calls are merged into one. */
export function requestUpdate() {
  if (pendingFrame === 0) {
    pendingFrame = requestAnimationFrame(runFrame);
  }
}

/**
 * Registers work to run when the page scrolls or changes size.
 *
 * @param {() => boolean|void} callback - Return true to run again next frame,
 *   for example while a movement is still settling.
 */
export function onPageFrame(callback) {
  frameCallbacks.push(callback);
  requestUpdate();
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
window.addEventListener("load", requestUpdate);
