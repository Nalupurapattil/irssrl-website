/**
 * @file Small interactions for the IRS Srl website.
 *
 * Every feature here is an improvement on a page that already works
 * without JavaScript: links, content and contact details are plain HTML.
 * Each feature starts only if its elements are on the page.
 */

/** How far the page scrolls before the header gets its bottom line, in pixels. */
const HEADER_LINE_OFFSET = 8;

/** How far the hero photo lags behind the scroll (0 = not at all), as in version 1. */
const HERO_DRIFT = 0.18;

/** Extra zoom the hero photo gains over one screen of scrolling. */
const HERO_ZOOM = 0.07;

/** Part of a section that must be on screen before it fades in. */
const REVEAL_THRESHOLD = 0.12;

/** Time after which every entrance animation has finished, in ms. */
const REVEAL_SETTLE_TIME = 2400;

/** After this many items in one group the delay starts again, so none waits long. */
const MAX_STAGGERED_ITEMS = 4;

/** A message sent sooner than this after the page opened is treated as spam, in ms. */
const MINIMUM_FILL_TIME = 3000;

/** Loose email check: something@something.something, no spaces. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Adds a line under the header once the page has scrolled. */
function initHeaderLine() {
  const header = document.querySelector("[data-header]");
  if (!header) return;
  const hero = document.querySelector("[data-hero]");
  if (hero) document.documentElement.classList.add("has-hero-header");

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > HEADER_LINE_OFFSET);
    // The see-through header only suits the photo; turn it solid after it.
    if (hero) {
      const isPastHero = window.scrollY > hero.offsetHeight - header.offsetHeight;
      header.classList.toggle("is-past-hero", isPastHero);
    }
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/**
 * Makes the hero photo drift slowly and zoom in a little as the page
 * scrolls, as in version 1. Runs at most once per frame, and only while the
 * photo is on screen. Off when the visitor prefers reduced motion.
 */
function initHeroDrift() {
  const hero = document.querySelector("[data-hero]");
  const image = document.querySelector("[data-hero-image]");
  if (!hero || !image || prefersReducedMotion) return;

  let framePending = false;
  const update = () => {
    framePending = false;
    const scrolled = window.scrollY;
    if (scrolled > hero.offsetHeight) return;
    const drift = scrolled * HERO_DRIFT;
    const scale = 1 + (scrolled / window.innerHeight) * HERO_ZOOM;
    image.style.transform = `translate3d(0, ${drift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  };
  const requestUpdate = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", requestUpdate, { passive: true });
}

/**
 * Opens and closes the navigation panel on small screens.
 * Closes on a link choice, the Escape key or a click outside the header.
 */
function initMenu() {
  const button = document.querySelector("[data-menu-button]");
  const nav = document.querySelector("[data-nav]");
  const label = document.querySelector("[data-menu-label]");
  if (!button || !nav) return;

  // Tells the style sheet the panel can be hidden, because it can be reopened.
  document.documentElement.classList.add("has-menu");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? button.dataset.labelClose : button.dataset.labelOpen;
  };

  button.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-header]")) setOpen(false);
  });
}

/**
 * Fades sections in once as they reach the screen.
 *
 * The page head sets "has-reveal" only when motion is allowed, so items
 * start hidden without a visible flash. Items in the same list get a
 * growing --reveal-index, so a row of cards appears one after another.
 */
function initReveal() {
  const root = document.documentElement;
  const items = document.querySelectorAll("[data-reveal]");
  if (!root.classList.contains("has-reveal")) return;
  if (!items.length || prefersReducedMotion || !("IntersectionObserver" in window)) {
    root.classList.remove("has-reveal");
    return;
  }

  for (const item of items) {
    const siblings = [...item.parentElement.children].filter((child) => child.hasAttribute("data-reveal"));
    const index = siblings.indexOf(item);
    if (index > 0) item.style.setProperty("--reveal-index", String(index % MAX_STAGGERED_ITEMS));
  }
  root.classList.add("has-reveal-ready");

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
        // Once settled, drop the delay so later hover effects respond at once.
        setTimeout(() => entry.target.style.removeProperty("--reveal-index"), REVEAL_SETTLE_TIME);
      }
    },
    { threshold: REVEAL_THRESHOLD },
  );
  items.forEach((item) => observer.observe(item));
}

/** "Ask about this" links on service cards choose that service in the form. */
function initServiceLinks() {
  const select = document.querySelector("#field-service");
  if (!select) return;
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      select.value = link.dataset.service;
    });
  });
}

/**
 * Loads the Google map only after the visitor asks for it, so Google sets
 * no cookies for people who never open the map.
 */
function initMap() {
  const map = document.querySelector("[data-map]");
  const button = map?.querySelector("[data-map-button]");
  if (!map || !button) return;
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = map.dataset.mapSrc;
    frame.title = map.dataset.mapTitle;
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    map.replaceChildren(frame);
    map.classList.add("is-loaded");
  });
}

/** Keeps the copyright year current without editing the page each January. */
function initYear() {
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
}

// ------------------------------------------------------------ quote form

/**
 * Checks one form field and shows or clears its error message.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} field
 * @param {Record<string, string>} messages Error texts in the page language.
 * @returns {boolean} True when the field is valid.
 */
function validateField(field, messages) {
  let error = "";
  if (field.type === "checkbox") {
    if (field.required && !field.checked) error = messages.consent;
  } else {
    const value = field.value.trim();
    if (field.required && !value) error = messages.required;
    else if (field.type === "email" && value && !EMAIL_PATTERN.test(value)) error = messages.email;
  }

  const container = field.closest(".field");
  let errorElement = container.querySelector(".field-error");
  if (error) {
    if (!errorElement) {
      errorElement = document.createElement("p");
      errorElement.className = "field-error";
      errorElement.id = `${field.id}-error`;
      container.append(errorElement);
    }
    errorElement.textContent = error;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", errorElement.id);
  } else {
    errorElement?.remove();
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  }
  return !error;
}

/**
 * Writes the enquiry as plain text, for the email fallback.
 * @param {HTMLFormElement} form
 * @returns {string}
 */
function enquiryAsText(form) {
  const lines = [];
  for (const field of form.querySelectorAll("input:not([type=checkbox]), select, textarea")) {
    if (field.name === "website" || !field.value.trim()) continue;
    const label = form.querySelector(`label[for="${field.id}"]`).firstChild.textContent.trim();
    const value = field.tagName === "SELECT" ? field.selectedOptions[0].textContent : field.value.trim();
    lines.push(`${label}: ${value}`);
  }
  return lines.join("\n");
}

/**
 * Validates the quote form and sends it.
 *
 * With a form service address (data-endpoint) it posts the fields there.
 * Without one it opens the visitor's email app addressed to the company
 * (data-email), or explains that the form is not active yet.
 */
function initQuoteForm() {
  const form = document.querySelector("[data-quote-form]");
  if (!form) return;
  const messages = JSON.parse(form.querySelector("[data-form-messages]").textContent);
  const status = form.querySelector("[data-form-status]");
  const submitButton = form.querySelector("[type=submit]");
  const fields = [...form.querySelectorAll("input, select, textarea")].filter(
    (field) => field.name !== "website",
  );
  const openedAt = Date.now();

  const showStatus = (text, kind) => {
    status.textContent = text;
    status.className = `form-status${kind ? ` is-${kind}` : ""}`;
  };

  // Re-check a field as soon as the visitor fixes it, but not while typing the first time.
  fields.forEach((field) => {
    const event = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(event, () => {
      if (field.hasAttribute("aria-invalid")) validateField(field, messages);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const invalid = fields.filter((field) => !validateField(field, messages));
    if (invalid.length) {
      showStatus(messages.summary, "error");
      invalid[0].focus();
      return;
    }

    // A filled trap field or an instant submission comes from a robot:
    // pretend it worked, so the robot learns nothing, and send nothing.
    const isRobot = form.elements.website.value !== "" || Date.now() - openedAt < MINIMUM_FILL_TIME;
    if (isRobot) {
      showStatus(messages.success, "success");
      form.reset();
      return;
    }

    const { endpoint, email } = form.dataset;
    if (!endpoint) {
      if (email) {
        const body = encodeURIComponent(enquiryAsText(form));
        const subject = encodeURIComponent(messages.mailSubject);
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        showStatus(messages.mailFallback, "success");
      } else {
        showStatus(messages.inactive, "error");
      }
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = messages.sending;
    showStatus("", "");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`Form service answered ${response.status}`);
      form.reset();
      showStatus(messages.success, "success");
    } catch (error) {
      console.error(error);
      showStatus(messages.send, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = messages.submit;
    }
  });
}

initHeaderLine();
initHeroDrift();
initMenu();
initReveal();
initServiceLinks();
initMap();
initYear();
initQuoteForm();
