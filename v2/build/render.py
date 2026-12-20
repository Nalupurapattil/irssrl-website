"""Turns the content in content.py into HTML for each page.

Every function returns a string of HTML for one part of a page. All text is
escaped with esc(), so a quote or "<" in the content cannot break the page.
Paths are relative (`root` is "", "../" or "../../"), so the site works
both at its own domain and in a sub-folder such as GitHub Pages.
"""

import html
import json
import struct
from pathlib import Path

import config
from content import PROJECTS, SECTION_IDS, SERVICE_KEYS

IMAGE_FOLDER = Path(__file__).resolve().parent.parent / "assets" / "img"

# How wide each kind of image is drawn, for <img sizes>. These must match the
# layout: the browser uses them to pick the smallest file that looks sharp,
# so an overestimate makes visitors download far bigger photos than needed.
SIZES_CARD = "(min-width: 1100px) 400px, (min-width: 700px) 46vw, 92vw"
SIZES_SECTOR = "(min-width: 1000px) 400px, (min-width: 640px) 46vw, 92vw"
SIZES_HALF = "(min-width: 1100px) 680px, (min-width: 860px) 55vw, 92vw"

# Widths, in pixels, of the files available for each photo.
SECTOR_WIDTHS = (600, 1000)
COMPANY_WIDTHS = (600, 1000)
HERO_WIDTHS = (960, 1600, 2400)
HERO_TALL_WIDTHS = (640, 1000)


def esc(text):
    """Escapes text for use inside HTML content or a quoted attribute."""
    return html.escape(str(text), quote=True)


def image_size(path):
    """Reads the pixel width and height of a WebP file from its header.

    The sizes go into width/height attributes so the browser reserves the
    space before the image loads, and the page does not jump.
    """
    data = path.read_bytes()[:40]
    chunk = data[12:16]
    if chunk == b"VP8X":  # Extended format: 24-bit sizes, stored minus one.
        width = int.from_bytes(data[24:27], "little") + 1
        height = int.from_bytes(data[27:30], "little") + 1
    elif chunk == b"VP8 ":  # Lossy format: 14-bit sizes after a start code.
        width, height = struct.unpack("<HH", data[26:30])
        width, height = width & 0x3FFF, height & 0x3FFF
    elif chunk == b"VP8L":  # Lossless format: 14-bit sizes, packed in bits.
        bits = int.from_bytes(data[21:25], "little")
        width, height = (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    else:
        raise ValueError(f"{path.name} is not a WebP file")
    return width, height


def responsive_image(root, name, widths, alt, sizes, css_class="", eager=False):
    """Builds an <img> with a srcset of the given widths of one photo.

    Images below the first screen load lazily; `eager` is for the hero only.
    """
    largest = IMAGE_FOLDER / f"{name}-{widths[-1]}.webp"
    width, height = image_size(largest)
    srcset = ", ".join(f"{root}assets/img/{name}-{w}.webp {w}w" for w in widths)
    loading = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    class_attr = f' class="{css_class}"' if css_class else ""
    return (
        f'<img{class_attr} src="{root}assets/img/{name}-{widths[0]}.webp" srcset="{srcset}" '
        f'sizes="{sizes}" width="{width}" height="{height}" alt="{esc(alt)}" {loading}>'
    )


def pending(text, t):
    """Shows a real value, or a visible "to be confirmed" marker if it is None."""
    if text:
        return esc(text)
    return f'<span class="pending">{esc(t["ui"]["pending"])}</span>'


def office_address():
    """Returns the office address on one line, or None while it is incomplete."""
    if not (config.ADDRESS_STREET and config.ADDRESS_CITY):
        return None
    province = f" ({config.ADDRESS_PROVINCE})" if config.ADDRESS_PROVINCE else ""
    postcode = f"{config.ADDRESS_POSTCODE} " if config.ADDRESS_POSTCODE else ""
    return f"{config.ADDRESS_STREET}, {postcode}{config.ADDRESS_CITY}{province}"


# ---------------------------------------------------------------- page frame


def page(t, root, paths, title, description, body, page_type="home"):
    """Wraps a page body in the shared <head>, header and footer.

    `paths` maps each language code to that language's version of this page,
    relative to the site root, e.g. {"it": "", "en": "en/"}.
    """
    lang = t["lang"]
    canonical = f"{config.SITE_URL}/{paths[lang]}"
    alternates = "\n".join(
        f'  <link rel="alternate" hreflang="{code}" href="{config.SITE_URL}/{path}">'
        for code, path in paths.items()
    )
    robots = '  <meta name="robots" content="noindex, nofollow">\n' if config.PREVIEW else ""
    structured_data = business_data(t) if page_type == "home" else ""
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
{robots}  <link rel="canonical" href="{canonical}">
{alternates}
  <link rel="alternate" hreflang="x-default" href="{config.SITE_URL}/{paths['it']}">
  <meta name="theme-color" content="#16181b">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{esc(config.COMPANY_NAME)}">
  <meta property="og:locale" content="{t['locale']}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{config.SITE_URL}/assets/img/social-preview.jpg">
  <meta property="og:image:alt" content="{esc(t['meta']['social_alt'])}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="{root}assets/img/favicon.png">
  <link rel="preload" href="{root}assets/fonts/overpass.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{root}assets/site.css">
  <script>
    /* Runs before the first paint, so nothing flashes and then disappears:
       - has-menu keeps the small-screen menu closed from the start;
       - has-reveal hides content that will fade in (only if motion is allowed).
       If main.js has not taken over after 3 s, both are undone, so the page
       stays fully usable even if the script fails to load. */
    {{
      const root = document.documentElement;
      root.classList.add("has-menu");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {{
        root.classList.add("has-reveal");
      }}
      setTimeout(() => {{
        if (!root.classList.contains("has-reveal-ready")) root.classList.remove("has-reveal");
        if (!root.classList.contains("has-menu-ready")) root.classList.remove("has-menu");
      }}, 3000);
    }}
  </script>
  <script type="module" src="{root}assets/main.js"></script>
{structured_data}</head>
<body class="page-{page_type}">
  <a class="skip-link" href="#main">{esc(t['ui']['skip'])}</a>
{header(t, root, paths, page_type)}
  <main id="main">
{body}
  </main>
{footer(t, root, page_type)}
</body>
</html>
"""


def business_data(t):
    """Describes the company for search engines (schema.org), with known facts only."""
    data = {
        "@context": "https://schema.org",
        "@type": "GeneralContractor",
        "name": config.COMPANY_NAME,
        "url": f"{config.SITE_URL}/",
        "logo": f"{config.SITE_URL}/assets/img/favicon.png",
        "image": f"{config.SITE_URL}/assets/img/social-preview.jpg",
        "description": t["meta"]["home_description"],
        "areaServed": "IT",
    }
    if config.PHONE:
        data["telephone"] = config.PHONE
    if config.EMAIL:
        data["email"] = config.EMAIL
    if config.VAT_NUMBER:
        data["vatID"] = config.VAT_NUMBER
    if office_address():
        data["address"] = {
            "@type": "PostalAddress",
            "streetAddress": config.ADDRESS_STREET,
            "postalCode": config.ADDRESS_POSTCODE,
            "addressLocality": config.ADDRESS_CITY,
            "addressRegion": config.ADDRESS_PROVINCE,
            "addressCountry": "IT",
        }
    # "</" would end the script element early, so it is escaped.
    text = json.dumps(data, ensure_ascii=False, indent=2).replace("</", "<\\/")
    return f'  <script type="application/ld+json">\n{text}\n  </script>\n'


def section_link(t, root, page_type, key):
    """Link to a home page section; from other pages it goes back to the home page."""
    home = "" if page_type == "home" else (f"{root}en/" if t["lang"] == "en" else root or "./")
    return f"{home}#{SECTION_IDS[key]}"


def header(t, root, paths, page_type):
    """Site header: logo, section links, language switch and quote button."""
    links = "\n".join(
        f'          <li><a href="{section_link(t, root, page_type, key)}">{esc(label)}</a></li>'
        for key, label in t["nav"]
    )
    other = "en" if t["lang"] == "it" else "it"
    other_href = f"{root}{paths[other]}" or "./"
    home_href = (f"{root}en/" if t["lang"] == "en" else root) or "./"
    quote_href = section_link(t, root, page_type, "contact")
    return f"""  <header class="site-header" data-header>
    <div class="header-inner">
      <a class="brand" href="{home_href}" aria-label="{esc(t['ui']['home_link'])}">
        <img src="{root}assets/img/logo-mark.png" width="249" height="176" alt="">
        <img src="{root}assets/img/logo-name.png" width="339" height="84" alt="">
      </a>
      <nav class="main-nav" id="main-nav" aria-label="{esc(t['ui']['nav_label'])}" data-nav>
        <ul class="nav-links">
{links}
        </ul>
        <div class="nav-extra">
          <div class="language" aria-label="{esc(t['ui']['lang_label'])}">
            <span class="language-current" aria-current="true">{t['lang'].upper()}</span>
            <a href="{other_href}" hreflang="{other}" lang="{other}" title="{esc(t['other_lang_label'])}">{other.upper()}</a>
          </div>
          <a class="button button-primary nav-quote" href="{quote_href}">{esc(t['cta_quote'])}</a>
        </div>
      </nav>
      <a class="button button-primary header-quote" href="{quote_href}">{esc(t['cta_quote_short'])}</a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-nav"
        data-menu-button data-label-open="{esc(t['ui']['menu_open'])}" data-label-close="{esc(t['ui']['menu_close'])}">
        <span class="menu-icon" aria-hidden="true"></span><span data-menu-label>{esc(t['ui']['menu_open'])}</span>
      </button>
    </div>
  </header>"""


def footer(t, root, page_type):
    """Site footer: logo, description, links, contact details and legal links."""
    f = t["footer"]
    c = t["contact"]
    lang_root = f"{root}en/" if t["lang"] == "en" else root
    links = "\n".join(
        f'          <li><a href="{section_link(t, root, page_type, key)}">{esc(label)}</a></li>'
        for key, label in t["nav"]
    )
    email = f'<a href="mailto:{esc(config.EMAIL)}">{esc(config.EMAIL)}</a>' if config.EMAIL else pending(None, t)
    phone = (
        f'<a href="tel:{esc(config.PHONE.replace(" ", ""))}">{esc(config.PHONE)}</a>'
        if config.PHONE else pending(None, t)
    )
    return f"""  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-about">
        <img class="footer-logo" src="{root}assets/img/logo-name.png" width="339" height="84" alt="{esc(config.COMPANY_NAME)}" loading="lazy">
        <p>{esc(f['description'])}</p>
      </div>
      <div>
        <h2 class="footer-title">{esc(f['nav_title'])}</h2>
        <ul class="footer-list">
{links}
        </ul>
      </div>
      <div>
        <h2 class="footer-title">{esc(f['contact_title'])}</h2>
        <dl class="footer-list footer-details">
          <div><dt>{esc(c['phone'])}</dt><dd>{phone}</dd></div>
          <div><dt>{esc(c['email'])}</dt><dd>{email}</dd></div>
          <div><dt>{esc(c['office'])}</dt><dd>{pending(office_address(), t)}</dd></div>
          <div><dt>{esc(c['vat'])}</dt><dd>{pending(config.VAT_NUMBER, t)}</dd></div>
        </dl>
      </div>
      <div>
        <h2 class="footer-title">{esc(f['legal_title'])}</h2>
        <ul class="footer-list">
          <li><a href="{lang_root}privacy/">{esc(f['privacy'])}</a></li>
          <li><a href="{lang_root}cookie/">{esc(f['cookie'])}</a></li>
        </ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>© <span data-year>2026</span> {esc(config.COMPANY_NAME)}. {esc(f['copyright'])}</p>
      <p>{esc(f['photo_credit'])}</p>
    </div>
  </footer>"""


# ------------------------------------------------------------- home sections


def section_heading(title, intro=None, heading_id=None):
    """Section title with an optional one-line introduction beside it.

    Wide screens set the two side by side, like an editorial spread; there is
    deliberately no small label above the title (see corporate-web-design).
    """
    id_attr = f' id="{heading_id}"' if heading_id else ""
    intro_html = f'\n          <p class="section-intro">{esc(intro)}</p>' if intro else ""
    return f"""          <h2 class="section-title"{id_attr}>{esc(title)}</h2>{intro_html}"""


def hero(t, root):
    """First screen: what IRS does, with one main and one secondary action."""
    h = t["hero"]
    wide_width, wide_height = image_size(IMAGE_FOLDER / f"hero-roller-{HERO_WIDTHS[-1]}.webp")
    tall_width, tall_height = image_size(IMAGE_FOLDER / f"hero-roller-tall-{HERO_TALL_WIDTHS[-1]}.webp")
    wide_srcset = ", ".join(f"{root}assets/img/hero-roller-{w}.webp {w}w" for w in HERO_WIDTHS)
    tall_srcset = ", ".join(f"{root}assets/img/hero-roller-tall-{w}.webp {w}w" for w in HERO_TALL_WIDTHS)
    return f"""    <section class="hero" aria-labelledby="hero-title">
      <picture class="hero-media">
        <source media="(max-width: 700px)" srcset="{tall_srcset}" sizes="100vw" width="{tall_width}" height="{tall_height}">
        <img src="{root}assets/img/hero-roller-{HERO_WIDTHS[1]}.webp" srcset="{wide_srcset}"
          sizes="100vw" width="{wide_width}" height="{wide_height}" alt="{esc(h['image_alt'])}" fetchpriority="high">
      </picture>
      <div class="container hero-content">
        <p class="hero-label">{esc(h['label'])}</p>
        <h1 class="hero-title" id="hero-title">{esc(h['title'])}</h1>
        <p class="hero-text">{esc(h['text'])}</p>
        <div class="hero-actions">
          <a class="button button-primary button-large" href="#{SECTION_IDS['contact']}">{esc(t['cta_quote'])}</a>
          <a class="button button-outline-light button-large" href="#{SECTION_IDS['services']}">{esc(h['secondary'])}</a>
        </div>
      </div>
    </section>"""


def company(t, root):
    """Who IRS is: a large statement, then the photo beside the details."""
    c = t["company"]
    paragraphs = "\n".join(f"            <p>{esc(p)}</p>" for p in c["paragraphs"])
    points = "\n".join(
        f'            <div><dt>{esc(name)}</dt><dd>{esc(text)}</dd></div>' for name, text in c["points"]
    )
    image = responsive_image(root, "company-roller", COMPANY_WIDTHS, c["image_alt"], SIZES_HALF)
    return f"""    <section class="section" id="{SECTION_IDS['company']}" aria-labelledby="company-title">
      <div class="container">
        <h2 class="statement" id="company-title" data-reveal>{esc(c['title'])}</h2>
        <div class="company-grid">
          <figure class="company-media" data-reveal>
            {image}
          </figure>
          <div class="company-text" data-reveal>
            <div class="company-body">
{paragraphs}
            </div>
            <dl class="ruled-list">
{points}
            </dl>
          </div>
        </div>
      </div>
    </section>"""


def services(t, root):
    """Service tiles; each link opens the form with that service chosen."""
    s = t["services"]
    tiles = "\n".join(
        f"""          <li class="tile" data-reveal>
            <div class="tile-media">{responsive_image(root, item['image'], item['widths'], item['alt'], SIZES_CARD)}</div>
            <h3 class="tile-title">{esc(item['name'])}</h3>
            <p>{esc(item['text'])}</p>
            <a class="text-link" href="#{SECTION_IDS['contact']}" data-service="{item['key']}">{esc(s['link'])}<span class="visually-hidden">: {esc(item['name'])}</span></a>
          </li>"""
        for item in s["items"]
    )
    return f"""    <section class="section section-light" id="{SECTION_IDS['services']}" aria-labelledby="services-title">
      <div class="container">
        <div class="section-head" data-reveal>
{section_heading(s['title'], s['intro'], 'services-title')}
        </div>
        <ul class="tile-grid" role="list">
{tiles}
        </ul>
      </div>
    </section>"""


def sectors(t, root):
    """Grid of the kinds of places IRS works on."""
    s = t["sectors"]
    tiles = "\n".join(
        f"""          <li class="sector" data-reveal>
            {responsive_image(root, item['image'], SECTOR_WIDTHS, item['alt'], SIZES_SECTOR, 'sector-image')}
            <div class="sector-text">
              <h3>{esc(item['name'])}</h3>
              <p>{esc(item['text'])}</p>
            </div>
          </li>"""
        for item in s["items"]
    )
    return f"""    <section class="section section-dark" id="{SECTION_IDS['sectors']}" aria-labelledby="sectors-title">
      <div class="container">
        <div class="section-head" data-reveal>
{section_heading(s['title'], s['intro'], 'sectors-title')}
        </div>
        <ul class="sector-grid" role="list">
{tiles}
        </ul>
      </div>
    </section>"""


def projects(t, root):
    """Project portfolio, or an honest "being prepared" note while it is empty."""
    p = t["projects"]
    lang = t["lang"]
    if PROJECTS:
        cards = "\n".join(
            f"""          <li class="tile" data-reveal>
            <div class="tile-media">{responsive_image(root, item['image'], item['image_widths'], item[lang]['alt'], SIZES_CARD)}</div>
            <p class="project-meta">{esc(item[lang]['type'])} · {esc(item[lang]['location'])}{f" · {esc(p['year_label'])} {item['year']}" if item['year'] else ''}</p>
            <h3 class="tile-title">{esc(item[lang]['name'])}</h3>
            <p>{esc(item[lang]['text'])}</p>
          </li>"""
            for item in PROJECTS
        )
        content = f'        <ul class="tile-grid" role="list">\n{cards}\n        </ul>'
    else:
        content = f"""        <div class="projects-empty" data-reveal>
          <div>
            <h3>{esc(p['empty_title'])}</h3>
            <p>{esc(p['empty_text'])}</p>
          </div>
          <a class="button button-secondary" href="#{SECTION_IDS['contact']}">{esc(p['empty_link'])}</a>
        </div>"""
    return f"""    <section class="section" id="{SECTION_IDS['projects']}" aria-labelledby="projects-title">
      <div class="container">
        <div class="section-head" data-reveal>
{section_heading(p['title'], heading_id='projects-title')}
        </div>
{content}
      </div>
    </section>"""


def process(t):
    """Five steps from site visit to handover, placed along a drawn road.

    The ordered list carries the sequence for screen readers; the road with
    its lane markings shows it visually, instead of decorative numbers.
    """
    p = t["process"]
    steps = "\n".join(
        f"""          <li class="step" data-reveal>
            <h3>{esc(name)}</h3>
            <p>{esc(text)}</p>
          </li>"""
        for name, text in p["steps"]
    )
    return f"""    <section class="section section-light" id="{SECTION_IDS['process']}" aria-labelledby="process-title">
      <div class="container">
        <div class="section-head" data-reveal>
{section_heading(p['title'], heading_id='process-title')}
        </div>
        <ol class="steps" data-reveal>
{steps}
        </ol>
      </div>
    </section>"""


def why(t):
    """Four strengths, stated without figures or certifications."""
    w = t["why"]
    items = "\n".join(
        f'          <li class="reason" data-reveal><h3>{esc(name)}</h3><p>{esc(text)}</p></li>'
        for name, text in w["items"]
    )
    return f"""    <section class="section" aria-labelledby="why-title">
      <div class="container why-grid">
        <div data-reveal>
{section_heading(w['title'], heading_id='why-title')}
          <a class="button button-secondary" href="#{SECTION_IDS['contact']}">{esc(t['cta_quote'])}</a>
        </div>
        <ul class="reasons" role="list">
{items}
        </ul>
      </div>
    </section>"""


def contact(t, root):
    """Contact details, map on request and the quote request form."""
    c = t["contact"]
    f = c["fields"]
    lang_root = f"{root}en/" if t["lang"] == "en" else root
    phone = (
        f'<a href="tel:{esc(config.PHONE.replace(" ", ""))}">{esc(config.PHONE)}</a>'
        if config.PHONE else pending(None, t)
    )
    email = f'<a href="mailto:{esc(config.EMAIL)}">{esc(config.EMAIL)}</a>' if config.EMAIL else pending(None, t)
    address = office_address()
    if address:
        map_url = "https://www.google.com/maps?output=embed&q=" + html.escape(
            address.replace(" ", "+"), quote=True
        )
        map_html = f"""          <div class="map" data-map data-map-src="{map_url}" data-map-title="{esc(c['map_title'])}">
            <button class="button button-outline-light" type="button" data-map-button>{esc(c['map_button'])}</button>
            <p>{esc(c['map_note'])}</p>
          </div>"""
    else:
        map_html = f'          <div class="map"><p>{esc(c["map_pending"])}</p></div>'

    options = "\n".join(
        f'              <option value="{key}">{esc(item["name"])}</option>'
        for key, item in zip(SERVICE_KEYS, t["services"]["items"])
    )
    consent = esc(f["consent"]).replace(
        "{link}", f'<a href="{lang_root}privacy/" target="_blank">{esc(f["consent_link"])}</a>'
    )
    optional = f' <span class="optional">({esc(f["optional"])})</span>'
    # Messages the script needs, kept with the page so they match its language.
    messages = json.dumps(
        {
            **c["errors"],
            "sending": c["sending"],
            "success": c["success"],
            "mailFallback": c["mail_fallback"],
            "inactive": c["inactive"],
            "mailSubject": c["mail_subject"],
            "submit": c["submit"],
        },
        ensure_ascii=False,
    ).replace("</", "<\\/")  # "</" would end the script element early.
    return f"""    <section class="section section-brand contact" id="{SECTION_IDS['contact']}" aria-labelledby="contact-title">
      <div class="container contact-grid">
        <div class="contact-info" data-reveal>
{section_heading(c['title'], c['intro'], 'contact-title')}
          <dl class="contact-details">
            <div><dt>{esc(c['phone'])}</dt><dd>{phone}</dd></div>
            <div><dt>{esc(c['email'])}</dt><dd>{email}</dd></div>
            <div><dt>{esc(c['office'])}</dt><dd>{pending(address, t)}</dd></div>
            <div><dt>{esc(c['vat'])}</dt><dd>{pending(config.VAT_NUMBER, t)}</dd></div>
          </dl>
{map_html}
        </div>
        <form class="quote-form" data-quote-form novalidate
          data-endpoint="{esc(config.FORM_ENDPOINT or '')}" data-email="{esc(config.EMAIL or '')}">
          <h3 class="form-title">{esc(c['form_title'])}</h3>
          <div class="form-grid">
            <div class="field">
              <label for="field-name">{esc(f['name'])}</label>
              <input id="field-name" name="name" type="text" autocomplete="name" required maxlength="120">
            </div>
            <div class="field">
              <label for="field-company">{esc(f['company'])}{optional}</label>
              <input id="field-company" name="company" type="text" autocomplete="organization" maxlength="120">
            </div>
            <div class="field">
              <label for="field-email">{esc(f['email'])}</label>
              <input id="field-email" name="email" type="email" autocomplete="email" required maxlength="160">
            </div>
            <div class="field">
              <label for="field-phone">{esc(f['phone'])}{optional}</label>
              <input id="field-phone" name="phone" type="tel" autocomplete="tel" maxlength="40">
            </div>
            <div class="field">
              <label for="field-service">{esc(f['service'])}</label>
              <select id="field-service" name="service" required>
                <option value="">{esc(f['service_placeholder'])}</option>
{options}
                <option value="altro">{esc(f['service_other'])}</option>
              </select>
            </div>
            <div class="field">
              <label for="field-location">{esc(f['location'])}</label>
              <input id="field-location" name="location" type="text" required maxlength="160"
                placeholder="{esc(f['location_hint'])}" autocomplete="address-level2">
            </div>
            <div class="field field-wide">
              <label for="field-message">{esc(f['message'])}</label>
              <textarea id="field-message" name="message" rows="5" required maxlength="3000"
                placeholder="{esc(f['message_hint'])}"></textarea>
            </div>
            <!-- Hidden from people; spam robots fill it in, and the script then drops the message. -->
            <div class="field-trap" aria-hidden="true">
              <label for="field-website">Website</label>
              <input id="field-website" name="website" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div class="field field-wide field-check">
              <input id="field-consent" name="consent" type="checkbox" required>
              <label for="field-consent">{consent}</label>
            </div>
          </div>
          <p class="form-status" role="status" aria-live="polite" data-form-status></p>
          <button class="button button-primary button-large" type="submit">{esc(c['submit'])}</button>
          <script type="application/json" data-form-messages>{messages}</script>
        </form>
      </div>
    </section>"""


def home_body(t, root):
    """All home page sections, in the order a visitor's questions come up."""
    return "\n".join(
        [
            hero(t, root),
            company(t, root),
            services(t, root),
            sectors(t, root),
            projects(t, root),
            process(t),
            why(t),
            contact(t, root),
        ]
    )


# --------------------------------------------------------------- legal pages


def legal_body(t, root, kind):
    """Privacy or cookie page, with company details filled in where known."""
    legal = t[kind]
    values = {
        "company": esc(config.COMPANY_NAME),
        "address": pending(office_address(), t),
        "vat": pending(config.VAT_NUMBER, t),
        "email": (
            f'<a href="mailto:{esc(config.EMAIL)}">{esc(config.EMAIL)}</a>'
            if config.EMAIL else pending(None, t)
        ),
    }
    sections = "\n".join(
        f"""        <h2>{esc(heading)}</h2>
        <p>{esc(text).format(**values)}</p>"""
        for heading, text in legal["sections"]
    )
    home = (f"{root}en/" if t["lang"] == "en" else root) or "./"
    draft = f'        <p class="legal-note">{esc(legal["updated"])}</p>\n' if config.PREVIEW else ""
    return f"""    <article class="container legal">
        <h1>{esc(legal['title'])}</h1>
{draft}{sections}
        <p><a class="text-link" href="{home}">{esc(t['ui']['back_home'])}</a></p>
    </article>"""
