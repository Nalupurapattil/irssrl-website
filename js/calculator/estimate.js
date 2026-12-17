/**
 * @file Asphalt quantity formula. Kept apart from the page so it can be tested
 * and reused.
 */

/** Typical density of compacted asphalt, in tonnes per cubic metre. */
export const ASPHALT_DENSITY_T_PER_M3 = 2.4;

/** Load carried by one truck, in tonnes. Also stated in the page text. */
export const TRUCK_CAPACITY_T = 28;

const CENTIMETRES_PER_METRE = 100;

/**
 * @typedef {object} AsphaltEstimate
 * @property {number} areaM2 - Paved surface in square metres.
 * @property {number} volumeM3 - Compacted asphalt in cubic metres.
 * @property {number} tonnes - Asphalt weight in tonnes.
 * @property {number} truckloads - Whole trucks needed to deliver it.
 */

/**
 * Estimates the asphalt needed to pave a rectangular area.
 *
 * @param {number} lengthM - Road length in metres.
 * @param {number} widthM - Road width in metres.
 * @param {number} thicknessCm - Compacted thickness in centimetres.
 * @returns {AsphaltEstimate}
 * @throws {RangeError} If a dimension is not a number greater than zero.
 */
export function estimateAsphalt(lengthM, widthM, thicknessCm) {
  const dimensions = [lengthM, widthM, thicknessCm];
  if (!dimensions.every((value) => Number.isFinite(value) && value > 0)) {
    throw new RangeError("All dimensions must be numbers greater than zero.");
  }

  const areaM2 = lengthM * widthM;
  const volumeM3 = (areaM2 * thicknessCm) / CENTIMETRES_PER_METRE;
  const tonnes = volumeM3 * ASPHALT_DENSITY_T_PER_M3;

  // Decimal arithmetic can turn exactly 3 loads into 3.0000000000000004, which
  // would round up to a fourth truck. Trimming the tiny error first avoids that.
  const exactLoads = Number((tonnes / TRUCK_CAPACITY_T).toFixed(6));

  return { areaM2, volumeM3, tonnes, truckloads: Math.ceil(exactLoads) };
}
