/**
 * @file Entry point. Starts every interactive part of the page.
 *
 * Each feature lives in its own module and exposes one `init…` function.
 * Content that contains translatable text must be created before
 * `initLanguageSwitch()` runs, because that is when translations are collected.
 */

import { initCalculator } from "./calculator/calculator.js";
import { initDiagrams } from "./diagrams/index.js";
import { initLayersSection } from "./layers/layers-section.js";
import { initLanguageSwitch } from "./language.js";
import { initNavigation } from "./navigation.js";
import { initScrollEffects } from "./scroll-effects.js";
import { initSurfaceGallery } from "./surface-gallery.js";

// Lets the stylesheet hide inactive content only when scripts are running, so
// every text stays readable without JavaScript.
document.documentElement.classList.add("js");

initNavigation();
initScrollEffects();
initLayersSection();
initDiagrams();
initSurfaceGallery();
initCalculator();

// Must stay last: see the note at the top of this file.
initLanguageSwitch();
