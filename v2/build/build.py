"""Builds the IRS Srl website into plain HTML files.

Run from anywhere with Python 3.9 or newer (no packages needed):

    python3 v2/build/build.py

It writes the Italian pages at the site root, the English pages under en/,
joins the style sheets into assets/site.css, copies the script, and writes
sitemap.xml and robots.txt. Before writing anything it checks that both
languages have the same content structure and, for a launch build, that no
company detail is missing.
"""

import sys
from pathlib import Path

import config
import render
from content import TEXT

SITE_ROOT = Path(__file__).resolve().parent.parent
STYLE_FOLDER = SITE_ROOT / "src" / "css"
SCRIPT_SOURCE = SITE_ROOT / "src" / "js" / "main.js"

# Style sheets in the order they are joined: design tokens first, so every
# later file can use them; small-screen changes last, so they win.
STYLE_ORDER = [
    "tokens.css",
    "base.css",
    "components.css",
    "header.css",
    "sections.css",
    "contact.css",
    "footer.css",
    "motion.css",
    "legal.css",
]

# Each page in both languages: (kind, Italian path, English path).
PAGES = [
    ("home", "", "en/"),
    ("privacy", "privacy/", "en/privacy/"),
    ("cookie", "cookie/", "en/cookie/"),
]


def structure(value):
    """Describes the shape of nested content (keys and list lengths), ignoring the text."""
    if isinstance(value, dict):
        return {key: structure(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [structure(item) for item in value]
    return type(value).__name__


def check_content():
    """Stops the build if the languages differ or launch details are missing."""
    if structure(TEXT["it"]) != structure(TEXT["en"]):
        sys.exit("Italian and English content do not have the same structure.")
    missing = [name for name, value in config.REQUIRED_FOR_LAUNCH.items() if not value]
    if missing and not config.PREVIEW:
        sys.exit("Cannot build the launch version. Missing in config.py: " + ", ".join(missing))
    if missing:
        print("Preview build. Still missing for launch:", ", ".join(missing))


def depth_prefix(path):
    """Returns the relative way back to the site root from a page folder."""
    return "../" * path.count("/")


def build_pages():
    """Writes every page in both languages."""
    for kind, italian_path, english_path in PAGES:
        paths = {"it": italian_path, "en": english_path}
        for lang, path in paths.items():
            t = TEXT[lang]
            root = depth_prefix(path)
            if kind == "home":
                body = render.home_body(t, root)
                title, description = t["meta"]["home_title"], t["meta"]["home_description"]
            else:
                body = render.legal_body(t, root, kind)
                title = t["meta"][f"{kind}_title"]
                description = t["meta"][f"{kind}_description"]
            html = render.page(t, root, paths, title, description, body, page_type=kind)
            target = SITE_ROOT / path / "index.html"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(html, encoding="utf-8")


def build_assets():
    """Joins the style sheets into one file, so the page waits for one download only."""
    parts = []
    for name in STYLE_ORDER:
        parts.append(f"/* ---- {name} ---- */\n" + (STYLE_FOLDER / name).read_text(encoding="utf-8"))
    unused = {path.name for path in STYLE_FOLDER.glob("*.css")} - set(STYLE_ORDER)
    if unused:
        sys.exit("Style sheets not listed in STYLE_ORDER: " + ", ".join(sorted(unused)))
    header = "/* Built by build/build.py from src/css. Edit those files, not this one. */\n"
    (SITE_ROOT / "assets" / "site.css").write_text(header + "\n".join(parts), encoding="utf-8")
    (SITE_ROOT / "assets" / "main.js").write_text(SCRIPT_SOURCE.read_text(encoding="utf-8"), encoding="utf-8")


def build_search_files():
    """Writes sitemap.xml (with both languages of each page) and robots.txt."""
    entries = []
    for _, italian_path, english_path in PAGES:
        links = "".join(
            f'\n    <xhtml:link rel="alternate" hreflang="{lang}" href="{config.SITE_URL}/{path}"/>'
            for lang, path in (("it", italian_path), ("en", english_path))
        )
        for path in (italian_path, english_path):
            entries.append(f"  <url>\n    <loc>{config.SITE_URL}/{path}</loc>{links}\n  </url>")
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(entries) + "\n</urlset>\n"
    )
    (SITE_ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
    # Search engines read robots.txt only at the top of a domain. It is
    # written here so it is ready when the site moves to its own domain.
    rule = "Disallow: /" if config.PREVIEW else "Allow: /"
    robots = f"User-agent: *\n{rule}\n\nSitemap: {config.SITE_URL}/sitemap.xml\n"
    (SITE_ROOT / "robots.txt").write_text(robots, encoding="utf-8")


if __name__ == "__main__":
    check_content()
    build_assets()
    build_pages()
    build_search_files()
    print("Built", len(PAGES) * 2, "pages in", SITE_ROOT)
