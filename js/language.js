/**
 * @file English / Italian switch.
 *
 * English is the text written in the HTML. Italian sits beside it in a `data-it`
 * attribute. To translate a new element, add `data-it="…"` to it.
 */

import { selectAll } from "./utils/dom.js";

/** @typedef {"en"|"it"} Language */

/** Name under which the viewer's choice is remembered in their browser. */
const STORAGE_KEY = "lang";

/** @type {Array<() => void>} */
const changeListeners = [];

/**
 * Returns the language currently shown.
 *
 * @returns {Language}
 */
export function getLanguage() {
  return document.documentElement.lang === "it" ? "it" : "en";
}

/**
 * Registers work to repeat after the language changes, such as formatting numbers.
 *
 * @param {() => void} listener
 */
export function onLanguageChange(listener) {
  changeListeners.push(listener);
}

/**
 * Chooses the first language: the remembered one, otherwise the browser's.
 *
 * @returns {Language}
 */
function getInitialLanguage() {
  let language = null;
  try {
    language = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked, for example in private windows. The browser's
    // language is a good enough answer, so no message is needed.
  }
  language ||= navigator.language ?? "";
  return language.startsWith("it") ? "it" : "en";
}

/**
 * Remembers the viewer's choice for their next visit.
 *
 * @param {Language} language
 */
function rememberLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Not being able to remember the choice must not stop the switch working.
  }
}

/** Collects all translations, connects the EN/IT buttons and shows a language. */
export function initLanguageSwitch() {
  const translatedElements = selectAll("[data-it]");
  const buttons = selectAll(".language-switch button");

  // Keep the original English so the viewer can switch back to it.
  translatedElements.forEach((element) => {
    element.dataset.en = element.textContent;
  });

  /** @param {Language} language */
  const showLanguage = (language) => {
    document.documentElement.lang = language;
    translatedElements.forEach((element) => {
      element.textContent = element.dataset[language];
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.lang === language);
    });
    changeListeners.forEach((listener) => listener());
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      rememberLanguage(button.dataset.lang);
      showLanguage(button.dataset.lang);
    });
  });

  showLanguage(getInitialLanguage());
}
