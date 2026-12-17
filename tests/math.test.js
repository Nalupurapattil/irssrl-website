/**
 * @file Tests for the number helpers.
 */

import {
  clamp,
  createRandomGenerator,
  easeInOut,
  mixColors,
} from "../js/utils/math.js";
import { assertEqual, test } from "./test-runner.js";

test("clamp keeps values inside the range", () => {
  assertEqual([clamp(-1), clamp(0.5), clamp(2), clamp(9, 0, 4)], [0, 0.5, 1, 4]);
});

test("easeInOut keeps the start, middle and end in place", () => {
  assertEqual([0, 0.5, 1].map(easeInOut), [0, 0.5, 1]);
});

test("the random generator repeats the same numbers for the same seed", () => {
  const first = createRandomGenerator(41);
  const second = createRandomGenerator(41);
  assertEqual([first(), first(), first()], [second(), second(), second()]);
});

test("mixColors blends between two colours", () => {
  assertEqual(mixColors([0, 0, 0], [100, 200, 50], 0.5), [50, 100, 25]);
});
