/**
 * @file Minimal test runner, so the project needs no installation.
 */

/** @type {Array<{name: string, error: Error|null}>} */
export const results = [];

/**
 * Runs one test and records whether it passed.
 *
 * @param {string} name - What the code is expected to do.
 * @param {() => void} body - Throws when the expectation is not met.
 */
export function test(name, body) {
  try {
    body();
    results.push({ name, error: null });
  } catch (error) {
    results.push({ name, error });
  }
}

/**
 * Checks that two values match, comparing the contents of lists and objects.
 *
 * @param {unknown} actual
 * @param {unknown} expected
 * @throws {Error} When they differ.
 */
export function assertEqual(actual, expected) {
  const actualText = JSON.stringify(actual);
  const expectedText = JSON.stringify(expected);
  if (actualText !== expectedText) {
    throw new Error(`Expected ${expectedText} but got ${actualText}`);
  }
}

/**
 * Checks that a function refuses to run with a given type of error.
 *
 * @param {() => void} action
 * @param {ErrorConstructor} ErrorType
 * @throws {Error} When nothing, or a different error, is thrown.
 */
export function assertThrows(action, ErrorType) {
  try {
    action();
  } catch (error) {
    if (error instanceof ErrorType) {
      return;
    }
    throw new Error(`Expected ${ErrorType.name} but got ${error}`);
  }
  throw new Error(`Expected ${ErrorType.name} but nothing was thrown`);
}
