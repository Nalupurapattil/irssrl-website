/**
 * @file Runs every test and shows the results on tests/index.html. Also throws if
 * any test failed, so the failure appears in the browser console.
 */

import "./estimate.test.js";
import "./isometric.test.js";
import "./math.test.js";
import { results } from "./test-runner.js";

const failures = results.filter(({ error }) => error !== null);
const lines = results.map(({ name, error }) =>
  error ? `FAILED  ${name}\n        ${error.message}` : `passed  ${name}`,
);
lines.push("", `${results.length - failures.length} of ${results.length} tests passed`);
const report = lines.join("\n");

document.querySelector("#report").textContent = report;

if (failures.length > 0) {
  throw new Error(`${failures.length} test(s) failed`);
}
