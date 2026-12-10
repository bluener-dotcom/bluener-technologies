#!/usr/bin/env node
/* ==========================================================================
   BLUENER TECHNOLOGIES — tools/build-ar.mjs

   Generates the Arabic pages under /ar/ from the English pages plus the
   Arabic dictionary in assets/js/i18n.js, and keeps the hreflang alternates
   in step on both sides.

   Why a build step: the English pages carry the copy as static English text
   and swap it with JavaScript. A crawler that does not run JavaScript would
   therefore only ever see English, so the Arabic pages are written out with
   the Arabic text already in the HTML. The data-i18n attributes stay, which
   is what lets the language switch still work on the Arabic pages.

   Run from the repository root after changing copy in i18n.js or editing any
   English page:

       node tools/build-ar.mjs

   It rewrites ar/*.html from scratch and re-applies the hreflang block and
   the data-alt-ar attribute on the five English pages. It is safe to run
   repeatedly: the hreflang block sits between markers and is replaced, never
   duplicated.

   The Arabic text in ar/*.html is a static fallback for crawlers and for a
   browser with JavaScript off. A real visitor always gets the current text
   from i18n.js, so the two can only differ if this script has not been re-run
   after a copy change.
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";

const BASE = "https://bluener-dotcom.github.io/bluener-technologies/";
const AR_DIR = "ar";
const MAIN_JS_VERSION = "23";

const PAGES = [
  { file: "index.html", key: "Home", arFile: "ar/index.html", arRel: "ar/", enRel: "" },
  { file: "services.html", key: "Services", arFile: "ar/services.html", arRel: "ar/services.html", enRel: "services.html" },
  { file: "portfolio.html", key: "Portfolio", arFile: "ar/portfolio.html", arRel: "ar/portfolio.html", enRel: "portfolio.html" },
  { file: "about.html", key: "About", arFile: "ar/about.html", arRel: "ar/about.html", enRel: "about.html" },
  { file: "contact.html", key: "Contact", arFile: "ar/contact.html", arRel: "ar/contact.html", enRel: "contact.html" },
  { file: "verify.html", key: "Verify", arFile: "ar/verify.html", arRel: "ar/verify.html", enRel: "verify.html" },
];

/* The Arabic page decides its language from its own path, not from what the
   visitor last chose elsewhere: /ar/ is Arabic whatever localStorage says. An
   explicit ?lang=en still wins for that one page load. */
const AR_HEAD_SCRIPT = `  <script>
    (function () {
      var l = "ar";
      try {
        var fromUrl = new URLSearchParams(location.search).get("lang");
        if (fromUrl === "ar" || fromUrl === "en") l = fromUrl;
      } catch (e) {}
      var h = document.documentElement;
      h.setAttribute("lang", l);
      h.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    })();
  </script>`;

const log = [];

/* --------------------------------------------------------------- helpers */

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), "utf8");
}

function write(file, text) {
  fs.mkdirSync(path.dirname(path.join(process.cwd(), file)), { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), file), text);
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function escapeRe(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* Index of the `</tag>` that closes the element opened before `from`. */
function findMatchingClose(html, from, tag) {
  const openRe = new RegExp("<" + tag + "(?=[\\s>/])", "gi");
  const closeRe = new RegExp("</" + tag + "\\s*>", "gi");
  let depth = 1;
  let i = from;
  for (;;) {
    openRe.lastIndex = i;
    closeRe.lastIndex = i;
    const open = openRe.exec(html);
    const close = closeRe.exec(html);
    if (!close) return -1;
    if (open && open.index < close.index) {
      depth += 1;
      i = open.index + open[0].length;
    } else {
      depth -= 1;
      if (depth === 0) return close.index;
      i = close.index + close[0].length;
    }
  }
}

/* Replace the inner HTML of every element carrying data-i18n="key". */
function replaceI18nText(html, dict, pageName) {
  const re = /<([a-zA-Z][\w-]*)([^>]*\sdata-i18n="([A-Za-z0-9_]+)"[^>]*)>/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(html))) {
    const [full, tag, , key] = m;
    const value = dict[key];
    if (value === undefined) {
      log.push(`${pageName}: no Arabic for data-i18n="${key}"`);
      continue;
    }
    const openEnd = m.index + full.length;
    const closeAt = findMatchingClose(html, openEnd, tag);
    if (closeAt < 0) {
      log.push(`${pageName}: could not find the closing </${tag}> for "${key}"`);
      continue;
    }
    out += html.slice(last, openEnd) + value;
    last = closeAt;
    re.lastIndex = closeAt;
  }
  return out + html.slice(last);
}

/* Replace the value of one attribute on every element carrying a data-i18n-*
   marker (data-i18n-ph -> placeholder, data-i18n-aria -> aria-label). */
function replaceI18nAttribute(html, marker, attr, dict, pageName) {
  const re = new RegExp('<[a-zA-Z][\\w-]*[^>]*\\s' + marker + '="([A-Za-z0-9_]+)"[^>]*>', "g");
  return html.replace(re, (tagStr, key) => {
    const value = dict[key];
    if (value === undefined) {
      log.push(`${pageName}: no Arabic for ${marker}="${key}"`);
      return tagStr;
    }
    const attrRe = new RegExp("\\s" + attr + '="[^"]*"');
    if (attrRe.test(tagStr)) return tagStr.replace(attrRe, ` ${attr}="${escapeAttr(value)}"`);
    return tagStr.replace(/>$/, ` ${attr}="${escapeAttr(value)}">`);
  });
}

function setMeta(html, matcher, value, pageName) {
  const re = new RegExp("(<meta " + matcher + ' content=")[^"]*(")');
  if (!re.test(html)) {
    log.push(`${pageName}: meta not found for ${matcher}`);
    return html;
  }
  return html.replace(re, (_, head, tail) => head + escapeAttr(value) + tail);
}

function hreflangBlock(enAbs, arAbs) {
  return `  <!-- hreflang:start (written by tools/build-ar.mjs) -->
  <link rel="alternate" hreflang="en" href="${enAbs}">
  <link rel="alternate" hreflang="ar" href="${arAbs}">
  <link rel="alternate" hreflang="x-default" href="${enAbs}">
  <!-- hreflang:end -->`;
}

function applyHreflang(html, enAbs, arAbs, pageName) {
  const block = hreflangBlock(enAbs, arAbs);
  const marked = /  <!-- hreflang:start[^>]*-->\n[\s\S]*?  <!-- hreflang:end -->/;
  if (marked.test(html)) return html.replace(marked, block);
  const canonical = /  <link rel="canonical"[^>]*>\n/;
  if (!canonical.test(html)) {
    log.push(`${pageName}: no canonical line to anchor the hreflang block`);
    return html;
  }
  return html.replace(canonical, (line) => line + block + "\n");
}

/* ------------------------------------------------------- English pages */

function patchEnglish(page) {
  let html = read(page.file);
  const enAbs = BASE + page.enRel;
  const arAbs = BASE + page.arRel;

  html = html.replace(/<html lang="en" dir="ltr"[^>]*>/, `<html lang="en" dir="ltr" data-alt-ar="${page.arRel}">`);
  html = applyHreflang(html, enAbs, arAbs, page.file);
  html = html.replace(/assets\/js\/main\.js\?v=\d+/, `assets/js/main.js?v=${MAIN_JS_VERSION}`);
  write(page.file, html);
}

/* The English pages carry a shorter, older copy in their static text, while
   the dictionary is what a browser actually shows. This writes the dictionary
   into the English pages too, so the served HTML says what the rendered page
   says, with or without JavaScript. */
function applyEnglishStatic(page, dict) {
  let html = read(page.file);
  html = replaceI18nText(html, dict, page.file);
  html = replaceI18nAttribute(html, "data-i18n-ph", "placeholder", dict, page.file);
  html = replaceI18nAttribute(html, "data-i18n-aria", "aria-label", dict, page.file);
  write(page.file, html);
}

/* -------------------------------------------------------- Arabic pages */

function buildArabic(page, dict) {
  let html = read(page.file);
  const enAbs = BASE + page.enRel;
  const arAbs = BASE + page.arRel;

  /* static Arabic body */
  html = replaceI18nText(html, dict, page.arRel);
  html = replaceI18nAttribute(html, "data-i18n-ph", "placeholder", dict, page.arRel);
  html = replaceI18nAttribute(html, "data-i18n-aria", "aria-label", dict, page.arRel);

  /* document element */
  html = html.replace(/<html lang="en" dir="ltr"[^>]*>/, `<html lang="ar" dir="rtl" data-alt-en="${page.altFromAr || ""}">`);

  /* head */
  const title = dict["title" + page.key];
  const desc = dict["desc" + page.key];
  if (!title || !desc) log.push(`${page.arRel}: missing title/description keys`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title || "")}</title>`);
  html = setMeta(html, 'name="description"', desc, page.arRel);
  html = setMeta(html, 'property="og:title"', title, page.arRel);
  html = setMeta(html, 'property="og:description"', desc, page.arRel);
  html = setMeta(html, 'property="og:url"', arAbs, page.arRel);
  html = setMeta(html, 'property="og:image:alt"', "Bluener Technologies: تصميم وتطوير مواقع في مصر", page.arRel);
  html = setMeta(html, 'property="og:locale"', "ar_AR", page.arRel);
  html = setMeta(html, 'property="og:locale:alternate"', "en_GB", page.arRel);
  html = setMeta(html, 'name="twitter:title"', title, page.arRel);
  html = setMeta(html, 'name="twitter:description"', desc, page.arRel);
  html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${arAbs}">`);
  html = applyHreflang(html, enAbs, arAbs, page.arRel);

  /* the switch shows the page's own language as the one in use */
  html = html.replace(/data-lang-btn="ar" aria-pressed="[^"]*"/, 'data-lang-btn="ar" aria-pressed="true"');
  html = html.replace(/data-lang-btn="en" aria-pressed="[^"]*"/, 'data-lang-btn="en" aria-pressed="false"');

  /* paths one level deeper */
  html = html.replace(/(href|src|poster)="assets\//g, '$1="../assets/');

  /* the head script decides the language from the path */
  html = html.replace(/  <script>\n    \(function \(\) \{[\s\S]*?var l = "(?:en|ar)";[\s\S]*?<\/script>/, AR_HEAD_SCRIPT);

  write(page.arFile, html);
}

/* ------------------------------------------------------------------ main */

const i18nSource = read("assets/js/i18n.js");
const translations = new Function(i18nSource + "\nreturn translations;")();
const dict = translations.ar;

for (const page of PAGES) {
  patchEnglish(page);
  applyEnglishStatic(page, translations.en);
}

/* second pass: the Arabic pages are built from the patched English pages, and
   they need the Arabic counterpart path for the switch. */
for (const page of PAGES) {
  page.altFromAr = page.enRel === "" ? "../" : "../" + page.enRel;
  buildArabic(page, dict);
}

/* re-patch the Arabic pages' data-alt-en now that it is known */
for (const page of PAGES) {
  let html = read(page.arFile);
  html = html.replace(/<html lang="ar" dir="rtl"[^>]*>/, `<html lang="ar" dir="rtl" data-alt-en="${page.altFromAr}">`);
  write(page.arFile, html);
}

if (log.length) {
  console.error("Warnings:\n  " + log.join("\n  "));
  process.exitCode = 1;
} else {
  console.log(`Synced the English text on ${PAGES.length} pages, built ${PAGES.length} Arabic pages, refreshed hreflang on both sides.`);
}
