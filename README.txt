BLUENER TECHNOLOGIES — WEBSITE FILES
====================================

Six pages, full Arabic and English (Arabic is the default), works on desktop
and phone. No build tools, no framework: plain HTML, CSS and JavaScript.
Upload the whole folder to any static host and it runs.

FILES
-----
index.html          Home
services.html       Services (the three services from the brief)
portfolio.html      Portfolio (placeholder project cards)
about.html          About Us
team.html           Our Team (placeholder team cards)
contact.html        Contact + the project request form
assets/css/styles.css
assets/js/config.js   the contact form settings — the only file you normally edit
assets/js/i18n.js     all Arabic and English text
assets/js/main.js     page behaviour and the form send
assets/img/           favicon, app icon, social preview image

THE CONTACT FORM
----------------
The site is static, so the form sends through Web3Forms (web3forms.com), which
emails each submission to the inbox that owns the access key.

  assets/js/config.js, line 35:
      accessKey: "a0329acf-0755-406d-bc6b-82fd81d1d804",

That key is issued for 1bluener@gmail.com, so every request lands there.
To send to a different inbox, get a new key at web3forms.com and replace that
one line. Nothing else changes.

The form never shows a success message unless Web3Forms itself answers
{"success": true}. If the key is empty or the request fails, the visitor is
told the send failed and given the email address instead.

Note: the send is triggered by a button click, not a native form submit. Some
free hosts attach their own form handler that would otherwise take the message
to the host's inbox instead of yours. Do not change the button back to
type="submit".

PLACEHOLDERS TO REPLACE (marked in the pages)
---------------------------------------------
1. Portfolio: the project cards in portfolio.html are examples. Replace with
   real projects, real screenshots and real outcomes.
2. Our Team: the cards in team.html are examples. Add real names, roles and
   bios. No invented people are used anywhere on the site.
3. Social links: the footer says the official accounts are not published yet.
   Add the real URLs once the accounts exist.
4. Domain: the site currently lives at drophost.site. A real domain needs a
   host you control (Netlify, GitHub Pages, Cloudflare Pages).

TEXT AND LANGUAGES
------------------
Every visible string lives in assets/js/i18n.js, in matching Arabic and English
entries. Arabic is formal MSA. The AR / EN switch is in the header on every
page, and the choice is remembered across pages.

COLOURS AND FONTS
-----------------
Background #081629, buttons #2563EB, accents #22D3EE, text #FFFFFF.
Inter for Latin text, Tajawal with IBM Plex Sans Arabic fallback for Arabic.

PUBLISHING
----------
Upload this folder (or the zip) to any static host. All links are relative, so
it works at a domain root or in a subfolder.

If you edit the CSS or JS, change the ?v= number on those file references in
the HTML (currently ?v=12) so visitors' browsers fetch the new version instead
of a cached one. The host caches files for four hours, so a bump is the only
reliable way to push an edit.

BUTTONS AND LINKS
-----------------
Every "start a project" style button points at contact.html#project-form, which
lands the visitor on the form itself rather than the top of the Contact page.
The target is the wrapper with id="project-form" around the form. If you add a
new call-to-action button, point it at the same anchor.
