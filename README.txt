BLUENER TECHNOLOGIES — WEBSITE FILES
====================================

Five pages, full Arabic and English (Arabic is the default), built to work on
desktop and phone. No build tools and no framework: plain HTML, CSS and
JavaScript. Upload the whole folder to any static host and it runs.

FILES
-----
index.html          Home
services.html       Services, with what each one includes and what it costs
portfolio.html      Portfolio: four demos we built ourselves
about.html          About us
contact.html        Contact and the project request form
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

The demos linked from the portfolio live in their own repositories and are
labelled as demos everywhere they appear. Nothing on this site takes a payment.
