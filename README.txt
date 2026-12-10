BLUENER TECHNOLOGIES — WEBSITE FILES
====================================

Five pages, each in English and Arabic, built to work on desktop and phone.
The language follows the address: the plain URLs are English and the same
pages under ar/ are Arabic. No build tools and no framework: plain HTML, CSS
and JavaScript. Upload the whole folder to any static host and it runs.

FILES
-----
index.html          Home
services.html       Services, with what each one includes and what it costs
portfolio.html      Portfolio: four demos we built ourselves
about.html          About us
contact.html        Contact and the project request form
ar/                 The same five pages in Arabic, each with its own address
                    (ar/, ar/services.html, and so on), so search engines index
                    the Arabic text under an Arabic page title
team.html           Redirect to the home page (kept so old links still work)
sitemap.xml         Page list for search engines
robots.txt          Crawler rules and the sitemap location
assets/css/styles.css   all styling, desktop and phone
assets/js/config.js     the contact form settings — the only file you normally edit
assets/js/i18n.js       all Arabic and English text, page titles and descriptions
assets/js/main.js       page behaviour, language switch and the form send
assets/img/             favicon, app icon, screenshots, social preview image
assets/video/           the three walk-through videos on the portfolio page

EDITING
-------
1. Text: change it in assets/js/i18n.js, in both the en: and ar: blocks.
2. Form destination: assets/js/config.js.
3. Colours: the custom properties at the top of assets/css/styles.css.

After changing styles.css, i18n.js or main.js, raise the ?v= number on that
file in the five pages so returning visitors get the new version.

The pages are generated from i18n.js, not hand-edited. After changing any copy
in i18n.js, run this from the folder above:

    node tools/build-ar.mjs

It writes the English text into the five English pages as well, so the HTML a
crawler reads is the same copy a browser shows, then rewrites ar/*.html with the
Arabic text already in the HTML, and refreshes the hreflang links that tie each
English page to its Arabic counterpart. Running it twice changes nothing. It needs Node.js,
which is only used on your own machine: the published site has no build step.

Each page names its counterpart in the other language on the <html> tag
(data-alt-ar on the English pages, data-alt-en on the Arabic ones). That is
what the AR / EN switch follows, and what the ?lang=ar links keep working for
any link already in the wild.

The demos linked from the portfolio live in their own repositories and are
labelled as demos everywhere they appear. Nothing on this site takes a payment.
