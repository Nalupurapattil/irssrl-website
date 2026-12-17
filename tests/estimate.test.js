/**
 * @file Tests for the asphalt formula.
 */

import { estimateAsphalt } from "../js/calculator/estimate.js";
import { assertEqual, assertThrows, test } from "./test-runner.js";

test("estimates a 1,200 m road, 7.5 m wide and 10 cm thick", () => {
  assertEqual(estimateAsphalt(1200, 7.5, 10), {
    areaM2: 9000,
    volumeM3: 900,
    tonnes: 2160,
    truckloads: 78,
  });
});

test("does not add a truck when the load fits exactly", () => {
  // 350 m³ at 2.4 t/m³ is 840 t: exactly 30 trucks of 28 t.
  assertEqual(estimateAsphalt(500, 7, 10).truckloads, 30);
});

test("rounds a part load up to a whole truck", () => {
  assertEqual(estimateAsphalt(50, 2, 3).truckloads, 1);
});

test("rejects zero, negative and missing dimensions", () => {
  assertThrows(() => estimateAsphalt(0, 7.5, 10), RangeError);
  assertThrows(() => estimateAsphalt(1200, -1, 10), RangeError);
  assertThrows(() => estimateAsphalt(1200, 7.5, Number.NaN), RangeError);
});
