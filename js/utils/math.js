/**
 * @file Number helpers shared by the animations. No page access, so every
 * function here can be tested on its own.
 */

/**
 * Keeps a number inside a range.
 *
 * @param {number} value - Number to limit.
 * @param {number} [minimum=0] - Lowest allowed result.
 * @param {number} [maximum=1] - Highest allowed result.
 * @returns {number} The limited number.
 */
export function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

/**
 * Turns steady 0–1 progress into progress that starts and ends gently.
 *
 * @param {number} progress - Linear progress from 0 to 1.
 * @returns {number} Eased progress from 0 to 1 (the "smoothstep" curve).
 */
export function easeInOut(progress) {
  return progress * progress * (3 - 2 * progress);
}

/**
 * Creates a repeatable random number generator.
 *
 * Math.random() would scatter the drawing differently on every visit. A fixed
 * seed keeps the artwork identical each time.
 *
 * @param {number} seed - Whole number from 1 to 2147483646.
 * @returns {() => number} Function returning the next number between 0 and 1.
 */
export function createRandomGenerator(seed) {
  // Constants of the Park–Miller "minimal standard" generator.
  const MULTIPLIER = 16807;
  const MODULUS = 2147483647;
  let state = seed;

  return () => {
    state = (state * MULTIPLIER) % MODULUS;
    return state / MODULUS;
  };
}

/**
 * Blends two colours.
 *
 * @param {number[]} from - Starting colour as [red, green, blue], 0–255.
 * @param {number[]} to - Final colour as [red, green, blue], 0–255.
 * @param {number} amount - 0 gives `from`, 1 gives `to`.
 * @returns {number[]} The blended colour, rounded to whole channels.
 */
export function mixColors(from, to, amount) {
  return from.map((channel, index) =>
    Math.round(channel + (to[index] - channel) * amount),
  );
}
