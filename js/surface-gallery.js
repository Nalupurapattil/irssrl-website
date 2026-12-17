/**
 * @file Photo gallery of road types. The chosen photo widens and shows its text.
 */

import { selectAll } from "./utils/dom.js";

/** Mouse, keyboard and touch events that choose a photo. */
const ACTIVATION_EVENTS = ["pointerenter", "focus", "click"];

/** Connects the gallery photos. */
export function initSurfaceGallery() {
  const cards = selectAll(".surface-gallery article");

  const activate = (activeCard) => {
    cards.forEach((card) => {
      card.classList.toggle("is-active", card === activeCard);
    });
  };

  cards.forEach((card) => {
    ACTIVATION_EVENTS.forEach((eventName) => {
      card.addEventListener(eventName, () => activate(card));
    });
  });
}
