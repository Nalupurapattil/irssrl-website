/**
 * @file Tests for the isometric geometry.
 */

import {
  createProjection,
  createRoundedBox,
  toPathPoints,
} from "../js/utils/isometric.js";
import { assertEqual, test } from "./test-runner.js";

test("the projection places the square's corners on a diamond", () => {
  const project = createProjection(100, 50);
  assertEqual(project(0, 0), [100, 0]);
  assertEqual(project(1, 0), [200, 50]);
  assertEqual(project(1, 1), [100, 100]);
  assertEqual(project(0, 1), [0, 50]);
});

test("path points are written with one decimal", () => {
  assertEqual(toPathPoints([[0, 1], [2.25, 3.04]]), "0.0 1.0L2.3 3.0");
});

test("a box has closed top and side surfaces", () => {
  const { top, side } = createRoundedBox(createProjection(100, 50), 20);
  [top, side].forEach((path) => {
    assertEqual(path.startsWith("M") && path.endsWith("Z"), true);
    assertEqual(path.includes("NaN"), false);
  });
});
