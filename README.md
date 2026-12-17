# IRS Srl website

One-page website for a road construction and paving company, in English and
Italian. It uses plain HTML, CSS and JavaScript: nothing to install or build.

Client preview: <https://nalupurapattil.github.io/irssrl-website/>. GitHub Pages updates it after every push to `main`.

## Run it

The scripts are JavaScript modules, which browsers only load from a web server.
Opening `index.html` by double-clicking shows the page without animation.

From this folder, with Python 3 installed:

```bash
python3 -m http.server 4188
```

Then open <http://localhost:4188>.

## Run the tests

With the server running, open <http://localhost:4188/tests/>. The tests cover the
asphalt formula, the number helpers and the drawing geometry. Layout, scrolling
and the language switch are checked by hand.

## Folder structure

```
index.html              All page content, in both languages
css/                    Styles, one file per page section
  base.css              Brand colours, font, buttons
  responsive.css        Tablet, phone and reduced-motion changes (loads last)
js/
  main.js               Starts every feature
  language.js           English / Italian switch
  navigation.js         Drop-down cards and small-screen menu
  scroll-effects.js     Header, hero photo, painted road line
  surface-gallery.js    Expanding road-type photos
  calculator/
    estimate.js         Asphalt formula, with no page code
    calculator.js       Sliders, results and copy button
  layers/
    layer-data.js       The five layers: thickness, photo, drawing
    layer-artwork.js    Drawings on top of each layer
    layer-slab.js       Draws one 3D slab
    layers-section.js   Opens the road while scrolling
  diagrams/
    index.js            Runs the diagrams only while they are visible
    *-diagram.js        One file per diagram
  utils/                Shared helpers: page, maths, geometry, SVG, animation
img/  fonts/            Photos and the self-hosted Overpass font
tests/                  Automated tests
```

## Common changes

| To change | Edit |
|---|---|
| Any text | `index.html`: the element's text (English) and its `data-it` (Italian) |
| Phone, email, office, VAT number | The "To be added" values at the end of `index.html` |
| Logo | `img/logo-mark.png` (symbol), `img/logo-name.png` (name), `img/favicon.png` (browser tab) |
| Brand colours | The top of `css/base.css` |
| Asphalt density or truck size | `js/calculator/estimate.js`, and the two notes in `index.html` |
| Layer names and thicknesses | The `data-name-…` and `data-thickness-…` values in `index.html` |
| Scroll length of the road animation | `height` of `.layers` in `css/layers.css` |
| Diagram labels | The `createLabel` calls in `js/diagrams/` |

## Before going live

- Add the real contact details and VAT number.
- Confirm that the company offers every service and technology described.
- Remove the `noindex` line near the top of `index.html` so search engines can
  list the site.
- Change the address in `og:image` if the site moves to its own domain.

## Photo credits

All photos are from [Unsplash](https://unsplash.com) under its free licence,
including the opening road (Jason Krieger), yellow roller (Amir Maleky) and
bitumen truck (Tom Shamberger).
