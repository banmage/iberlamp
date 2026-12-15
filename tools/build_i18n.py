#!/usr/bin/env python3
"""Build the English and Chinese mirrors of the Iberlamp static site.

Usage:
    python3 tools/build_i18n.py            # build pages
    python3 tools/build_i18n.py --report   # build pages + untranslated report

The Spanish site at the repository root is the source of truth.  The script
adds the language switcher, SEO head block and i18n helper to the Spanish
pages (idempotently) and generates /en/ and /zh/ with the same filenames.
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
I18N_DIR = ROOT / "i18n"
SITE = "https://iberlamp.com"
PAGES = [
    "index.html",
    "sobre-nosotros.html",
    "productos.html",
    "proyectos.html",
    "blog.html",
    "blog-iluminacion-exterior.html",
    "blog-epoxi-grafeno.html",
    "blog-luz-paisaje.html",
    "blog-temperatura-color.html",
    "contacto.html",
    "aviso-legal.html",
]
LANGS = ["es", "en", "zh"]
LANG_LABEL = {"es": "ES", "en": "EN", "zh": "中文"}
LANG_ARIA = {"es": "Español", "en": "English", "zh": "中文"}
LOCALE = {"es": "es_ES", "en": "en_US", "zh": "zh_CN"}
LANG_NOUN = {
    "es": "Idioma",
    "en": "Language",
    "zh": "语言",
}
TRANSLATABLE_ATTRS = {
    "alt",
    "aria-label",
    "placeholder",
    "title",
    "content",
    "data-message",
    "data-label",
    "data-name",
    "data-desc",
    "data-series",
}
ASSET_ATTRS = ("src", "href", "data-img")


# --------------------------------------------------------------------------- #
# Dictionaries
# --------------------------------------------------------------------------- #

def load_dictionary() -> dict[str, dict[str, str]]:
    """Merge all i18n/*.json files. Later files override earlier ones."""
    merged: dict[str, dict[str, str]] = {}
    for path in sorted(I18N_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for source, vals in data.items():
            if not isinstance(vals, dict):
                continue
            entry = merged.setdefault(source, {})
            for lang in ("en", "zh"):
                if lang in vals:
                    entry[lang] = vals[lang]
    return merged


def norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def build_lookup(dictionary):
    exact = {}
    normalized = {}
    for source, vals in dictionary.items():
        exact[source] = vals
        normalized[norm(source)] = vals
    return exact, normalized


def translate(value: str, lang: str, exact, normalized, missing, where=""):
    """Translate a single string; returns None when no entry exists."""
    raw = html.unescape(value)
    stripped = raw.strip()
    if not stripped:
        return value

    candidates = [raw, stripped, norm(raw)]
    for candidate in candidates:
        vals = exact.get(candidate) or normalized.get(norm(candidate))
        if vals and vals.get(lang):
            return vals[lang]

    # Dynamic patterns composed at build time.
    if lang == "es":
        return None
    m = re.match(r"^Vista r[aá]pida de (.+)$", stripped, re.I)
    if m:
        inner = translate(m.group(1), lang, exact, normalized, missing, where)
        if inner:
            prefix = {"en": "Quick view of", "zh": "快速查看"}[lang]
            return f"{prefix} {inner}"
    m = re.match(r"^Serie (.+)$", stripped)
    if m:
        series = {"en": "Series", "zh": "系列"}[lang]
        return f"{series} {m.group(1)}"
    m = re.match(r"^(.+), serie (.+)$", stripped)
    if m:
        base = translate(m.group(1), lang, exact, normalized, missing, where)
        if base:
            if lang == "en":
                return f"{base}, {m.group(2)} series"
            return f"{base}，{m.group(2)} 系列"

    missing.add((lang, norm(raw), where))
    return None


# --------------------------------------------------------------------------- #
# HTML translation
# --------------------------------------------------------------------------- #

TAG_RE = re.compile(r"<[^>]+>")
SKIP_CONTENT = {"script", "style"}


def translate_html(source: str, lang: str, exact, normalized, missing, page: str) -> str:
    out: list[str] = []
    pos = 0
    skip_until = None

    for match in TAG_RE.finditer(source):
        text = source[pos:match.start()]
        tag = match.group(0)
        if text:
            if skip_until:
                out.append(text)
            else:
                out.append(translate_text_node(text, lang, exact, normalized, missing, page))
        out.append(tag)

        low = tag.lower()
        if low.startswith("<script"):
            skip_until = "</script>"
        elif low.startswith("<style"):
            skip_until = "</style>"
        elif low.startswith("</script") or low.startswith("</style"):
            skip_until = None
        elif skip_until and skip_until.lstrip("</").rstrip(">") in low:
            skip_until = None
        pos = match.end()

    tail = source[pos:]
    if tail:
        out.append(tail if skip_until else translate_text_node(tail, lang, exact, normalized, missing, page))
    return "".join(out)


LEAD_RE = re.compile(r"^(\s*)(.*?)(\s*)$", re.S)


def translate_text_node(text, lang, exact, normalized, missing, page):
    if not text.strip():
        return text
    lead = re.match(r"^\s*", text).group(0)
    trail = re.search(r"\s*$", text).group(0)
    core = text[len(lead):len(text) - len(trail) if trail else len(text)]
    translated = translate(core, lang, exact, normalized, missing, page)
    if translated is None:
        return text
    return lead + html.escape(translated, quote=False) + trail


ATTR_RE = re.compile(r'([\w:-]+)\s*=\s*(["\'])(.*?)\2', re.S)


def translate_attrs(tag: str, lang, exact, normalized, missing, page) -> str:
    def repl(m):
        name = m.group(1).lower()
        quote = m.group(2)
        value = m.group(3)
        if name in TRANSLATABLE_ATTRS:
            translated = translate(value, lang, exact, normalized, missing, page)
            if translated is not None:
                value = html.escape(translated, quote=True)
        return f"{m.group(1)}={quote}{value}{quote}"

    return ATTR_RE.sub(repl, tag)


def rewrite_assets(html_text: str) -> str:
    pattern = re.compile(r'(\b(?:src|href|data-img)=)(["\'])assets/', re.I)
    return pattern.sub(r"\1\2../assets/", html_text)


# --------------------------------------------------------------------------- #
# Language switcher / head / scripts
# --------------------------------------------------------------------------- #

def page_url(lang: str, page: str) -> str:
    suffix = "" if page == "index.html" else page
    if lang == "es":
        return f"{SITE}/{suffix}"
    return f"{SITE}/{lang}/{suffix}"


def rel_url(lang: str, page: str) -> str:
    """Relative URL from a generated page (en/zh) or the root page."""
    if page == "index.html":
        if lang == "es":
            return "../index.html"
        if lang == "zh":
            return "../zh/index.html"
        return "index.html"
    if lang == "es":
        return f"../{page}"
    if lang == "zh":
        return f"../zh/{page}"
    return page


def root_rel_url(lang: str, page: str) -> str:
    if lang == "es":
        return page
    return f"{lang}/{page}"


def lang_switcher(lang: str, page: str, root: bool) -> str:
    def href(target):
        return root_rel_url(target, page) if root else rel_url(target, page)

    items = []
    for target in LANGS:
        active = target == lang
        cls = ' class="is-active"' if active else ""
        current = ' aria-current="true"' if active else ""
        items.append(
            f'<a data-lang="{target}"{cls} href="{href(target)}"{current}>{LANG_LABEL[target]}</a>'
        )
    return f'''<span class="lang" aria-label="{LANG_NOUN[lang]}">
          {items[0]}
          <span>/</span>
          {items[1]}
          <span>/</span>
          {items[2]}
        </span>'''


def hero_rail(lang: str, page: str, root: bool) -> str:
    items = []
    for target in LANGS:
        active = target == lang
        cls = ' class="is-active"' if active else ""
        current = ' aria-current="true"' if active else ""
        href = root_rel_url(target, page) if root else rel_url(target, page)
        items.append(
            f'<a data-lang="{target}"{cls} href="{href}" aria-label="{LANG_ARIA[target]}"{current}>{LANG_LABEL[target]}</a>'
        )
    return (
        '<div class="hero__rail hero__rail--right">'
        + items[0]
        + "<span>/</span>"
        + items[1]
        + "<span>/</span>"
        + items[2]
        + "</div>"
    )


def mobile_switcher(lang: str, page: str, root: bool) -> str:
    def href(target):
        return root_rel_url(target, page) if root else rel_url(target, page)

    items = []
    for target in LANGS:
        active = target == lang
        cls = ' class="is-active"' if active else ""
        current = ' aria-current="true"' if active else ""
        items.append(
            f'<a data-lang="{target}"{cls} href="{href(target)}"{current}>{LANG_LABEL[target]}</a>'
        )
    return f'''<div class="mobile-menu__lang" aria-label="{LANG_NOUN[lang]}">
        {items[0]}<span>/</span>{items[1]}<span>/</span>{items[2]}
      </div>'''


HEAD_BLOCK_RE = re.compile(r"\n?  <!-- i18n:head -->.*?<!-- /i18n:head -->\n?", re.S)
DETECT_RE = re.compile(r"\n?  <!-- i18n:detect -->.*?<!-- /i18n:detect -->\n?", re.S)
MOBILE_LANG_RE = re.compile(r'\n?[ \t]*<div class="mobile-menu__lang".*?</div>', re.S)
TOPBAR_LANG_RE = re.compile(r'<span class="lang"[^>]*>.*?\n\s*</span>', re.S)
HERO_RAIL_RE = re.compile(r'<div class="hero__rail hero__rail--right">.*?</div>', re.S)
SCRIPT_RE = re.compile(r'[ \t]*<script src="(?:\.\./)?assets/js/i18n\.js[^"]*"[^>]*></script>\n?', re.I)


def head_block(lang: str, page: str) -> str:
    lines = ["", "  <!-- i18n:head -->"]
    lines.append(f'  <link rel="canonical" href="{page_url(lang, page)}">')
    for target in LANGS:
        lines.append(
            f'  <link rel="alternate" hreflang="{target}" href="{page_url(target, page)}">'
        )
    lines.append(
        f'  <link rel="alternate" hreflang="x-default" href="{page_url("en", page)}">'
    )
    lines.append(f'  <meta property="og:locale" content="{LOCALE[lang]}">')
    for target in LANGS:
        if target != lang:
            lines.append(
                f'  <meta property="og:locale:alternate" content="{LOCALE[target]}">'
            )
    lines.append(f'  <meta property="og:url" content="{page_url(lang, page)}">')
    lines.append("  <!-- /i18n:head -->")
    lines.append("")
    return "\n".join(lines)


def detect_block() -> str:
    return """
  <!-- i18n:detect -->
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("iberlamp-lang");
        if (saved === "en") { location.replace("en/"); return; }
        if (saved === "zh") { location.replace("zh/"); return; }
        if (saved) return;
        var lang = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
        if (lang.indexOf("es") === 0 || !lang) return;
        location.replace(lang.indexOf("zh") === 0 ? "zh/" : "en/");
      } catch (error) {}
    })();
  </script>
  <!-- /i18n:detect -->
"""


def update_head(html_text: str, lang: str, page: str, root: bool) -> str:
    html_text = HEAD_BLOCK_RE.sub("", html_text)
    # Drop the source og:url so the localized one is not duplicated.
    html_text = re.sub(r'\s*<meta property="og:url" content="[^"]*">', "", html_text)
    # Make og:image absolute and independent of the page depth.
    html_text = re.sub(
        r'(<meta property="og:image" content=")(?:\.\./)?assets/',
        r"\1https://iberlamp.com/assets/",
        html_text,
    )
    if not root:
        html_text = html_text.replace('<html lang="es">', f'<html lang="{lang}">', 1)
    # Place canonical block after the theme-color meta.
    marker = '<meta name="theme-color" content="#202022">'
    block = head_block(lang, page)
    if marker in html_text:
        html_text = html_text.replace(marker, marker + block, 1)
    else:
        html_text = html_text.replace("</head>", block + "</head>", 1)

    if root and page == "index.html":
        html_text = DETECT_RE.sub("", html_text)
        html_text = html_text.replace("</head>", detect_block() + "</head>", 1)
    else:
        html_text = DETECT_RE.sub("", html_text)

    # Add the i18n helper before main.js.
    html_text = SCRIPT_RE.sub("", html_text)
    return html_text


def ensure_script(html_text: str) -> str:
    """Insert i18n.js before main.js (idempotent)."""
    if "assets/js/i18n.js" in html_text:
        return html_text
    m = re.search(r'<script src="((?:\.\./)?assets/js/main\.js[^"]*)" defer></script>', html_text)
    if not m:
        return html_text
    tag = m.group(0)
    prefix = "../" if m.group(1).startswith("../") else ""
    return html_text.replace(
        tag,
        f'<script src="{prefix}assets/js/i18n.js?v=1" defer></script>\n  ' + tag,
        1,
    )


def bump_assets(html_text: str) -> str:
    html_text = re.sub(r"(assets/js/main\.js)\?v=\d+", r"\1?v=8", html_text)
    html_text = re.sub(r"(assets/css/style\.css)\?v=\d+", r"\1?v=7", html_text)
    return html_text


def update_switchers(html_text: str, lang: str, page: str, root: bool) -> str:
    html_text = TOPBAR_LANG_RE.sub(
        lambda _m: lang_switcher(lang, page, root), html_text, count=1
    )
    if page == "index.html":
        html_text = HERO_RAIL_RE.sub(lambda _m: hero_rail(lang, page, root), html_text, count=1)
    html_text = MOBILE_LANG_RE.sub("", html_text)
    if '<div class="mobile-menu__foot">' in html_text:
        html_text = html_text.replace(
            '<div class="mobile-menu__foot">',
            mobile_switcher(lang, page, root) + '\n      <div class="mobile-menu__foot">',
            1,
        )
    return html_text


LEGAL_NOTE = {
    "en": "This is a courtesy translation. In the event of any discrepancy, the Spanish version of this legal notice prevails.",
    "zh": "本页面为方便阅读而翻译。如中英文版本与西班牙语版本存在任何差异，以西班牙语版本为准。",
}


def add_legal_note(html_text: str, lang: str) -> str:
    if lang == "es" or 'class="legal-note"' in html_text:
        return html_text
    note = f'<p class="legal-note">{LEGAL_NOTE[lang]}</p>\n          '
    return html_text.replace(
        '<div class="legal-body" data-reveal>',
        '<div class="legal-body" data-reveal>\n          ' + note,
        1,
    )


# --------------------------------------------------------------------------- #
# Build
# --------------------------------------------------------------------------- #

def build_page(source_html: str, lang: str, page: str, exact, normalized, missing, root=False):
    if root:
        text = source_html
    else:
        text = translate_html(source_html, lang, exact, normalized, missing, page)
        # Translate attributes tag by tag.
        text = TAG_RE.sub(
            lambda m: translate_attrs(m.group(0), lang, exact, normalized, missing, page)
            if not m.group(0).startswith("<!") else m.group(0),
            text,
        )
        text = rewrite_assets(text)
    text = update_head(text, lang, page, root)
    text = update_switchers(text, lang, page, root)
    text = ensure_script(text)
    text = bump_assets(text)
    if page == "aviso-legal.html":
        text = add_legal_note(text, lang)
    return text


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", action="store_true", help="write untranslated report")
    args = parser.parse_args()

    dictionary = load_dictionary()
    exact, normalized = build_lookup(dictionary)
    missing: set[tuple[str, str, str]] = set()

    # 1. Update the Spanish pages in place.
    for page in PAGES:
        source = (ROOT / page).read_text(encoding="utf-8")
        updated = build_page(source, "es", page, exact, normalized, missing, root=True)
        (ROOT / page).write_text(updated, encoding="utf-8")

    # 2. Generate the mirrors from the freshly updated Spanish source.
    for lang in ("en", "zh"):
        out_dir = ROOT / lang
        out_dir.mkdir(exist_ok=True)
        for page in PAGES:
            source = (ROOT / page).read_text(encoding="utf-8")
            translated = build_page(source, lang, page, exact, normalized, missing)
            (out_dir / page).write_text(translated, encoding="utf-8")

    if args.report:
        report_path = Path("/tmp/opencode/i18n-untranslated.txt")
        report_path.parent.mkdir(parents=True, exist_ok=True)
        lines = ["UNTRANSLATED STRINGS", "=" * 60]
        for lang, source, page in sorted(missing):
            lines.append(f"[{lang}] {page}: {source}")
        report_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"Untranslated entries: {len(missing)} -> {report_path}")

    # Basic sanity checks.
    for lang in ("en", "zh"):
        for page in PAGES:
            target = ROOT / lang / page
            if not target.exists():
                print(f"missing generated page: {target}", file=sys.stderr)
                return 1
    print(f"Built {len(PAGES)} Spanish pages and {2 * len(PAGES)} translated pages.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
