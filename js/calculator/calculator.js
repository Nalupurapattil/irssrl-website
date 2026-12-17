/**
 * @file "How much asphalt will it take?" form: reads the sliders, shows the
 * estimate and copies a summary for an enquiry.
 */

import { getLanguage, onLanguageChange } from "../language.js";
import { select } from "../utils/dom.js";
import { estimateAsphalt } from "./estimate.js";

/** Longest result, in characters, that fits at the normal headline size. */
const MAX_CHARACTERS_AT_FULL_SIZE = 5;

/** Screen width shared between the characters of a longer result, in vw. */
const LONG_RESULT_WIDTH_VW = 72;

/** Regional format for numbers: 1,200.5 in English and 1.200,5 in Italian. */
const NUMBER_LOCALES = { en: "en-GB", it: "it-IT" };

/**
 * Formats a number for the current language.
 *
 * @param {number} value
 * @param {number} [maximumFractionDigits=0] - Decimals to keep at most.
 * @returns {string}
 */
function formatNumber(value, maximumFractionDigits = 0) {
  return value.toLocaleString(NUMBER_LOCALES[getLanguage()], {
    maximumFractionDigits,
    // Italian normally leaves out the separator in four-digit numbers. Showing
    // it always keeps results consistent while a slider moves.
    useGrouping: "always",
  });
}

/**
 * Writes the sentence the visitor can paste into an enquiry.
 *
 * @param {{length: string, width: string, thickness: string}} size - Formatted.
 * @param {{area: string, tonnes: string}} result - Formatted.
 * @returns {string}
 */
function createSummary(size, result) {
  if (getLanguage() === "it") {
    return (
      `Lunghezza ${size.length}, larghezza ${size.width}, ` +
      `spessore ${size.thickness}: ${result.area}, ` +
      `circa ${result.tonnes} t di asfalto.`
    );
  }
  return (
    `Length ${size.length}, width ${size.width}, ` +
    `thickness ${size.thickness}: ${result.area}, ` +
    `about ${result.tonnes} t of asphalt.`
  );
}

/** Connects the calculator. The first result appears when the language is set. */
export function initCalculator() {
  const form = select("#calculator-form");
  const lengthInput = select("#road-length");
  const widthInput = select("#road-width");
  const thicknessInput = select("#asphalt-thickness");
  const tonnesOutput = select("#result-tonnes");
  const copyStatus = select("#copy-status");
  let summary = "";

  const update = () => {
    const lengthM = Number(lengthInput.value);
    const widthM = Number(widthInput.value);
    const thicknessCm = Number(thicknessInput.value);
    const estimate = estimateAsphalt(lengthM, widthM, thicknessCm);

    const size = {
      length: `${formatNumber(lengthM)} m`,
      width: `${formatNumber(widthM, 1)} m`,
      thickness: `${thicknessCm} cm`,
    };
    const result = {
      area: `${formatNumber(estimate.areaM2)} m²`,
      tonnes: formatNumber(estimate.tonnes),
    };

    select("#road-length-value").textContent = size.length;
    select("#road-width-value").textContent = size.width;
    select("#asphalt-thickness-value").textContent = size.thickness;
    select("#result-area").textContent = result.area;
    select("#result-volume").textContent = `${formatNumber(estimate.volumeM3)} m³`;
    select("#result-trucks").textContent = formatNumber(estimate.truckloads);
    tonnesOutput.textContent = result.tonnes;

    // Shrink long results such as "90,000" so they stay on one line.
    const characters = result.tonnes.length;
    tonnesOutput.style.fontSize =
      characters > MAX_CHARACTERS_AT_FULL_SIZE
        ? `clamp(72px, ${(LONG_RESULT_WIDTH_VW / characters).toFixed(1)}vw, 230px)`
        : "";

    summary = createSummary(size, result);
    // An old "Copied" message would be misleading once the figures change.
    copyStatus.textContent = "";
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      copyStatus.textContent = getLanguage() === "it" ? "Copiato." : "Copied.";
    } catch {
      // Browsers may refuse clipboard access. Showing the text lets the visitor
      // select and copy it by hand.
      copyStatus.textContent = summary;
    }
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => event.preventDefault());
  select("#copy-estimate").addEventListener("click", copySummary);
  onLanguageChange(update);
}
