/* ==========================================================================
   BLUENER TECHNOLOGIES — config.js

   THE ONLY FILE THAT NEEDS EDITING TO SWITCH THE CONTACT FORM ON.
   ==========================================================================

   HOW THE FORM WORKS
   ------------------
   The site is static: it has no server of its own. The form posts to
   Web3Forms (web3forms.com), which forwards each submission by email to the
   inbox that owns the access key.

   STEP 1  Get the key (once)
   Go to https://web3forms.com, enter the company inbox, and Web3Forms emails
   an access key to that inbox. No account and no password.

   STEP 2  Paste the key into the line below, inside the quotes:

              accessKey: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",

   That is the whole switch. Save, re-upload the site, and every submission
   from the form is emailed to the inbox the key was issued for.

   WHILE THE KEY IS EMPTY the form does not pretend to send: it shows the
   visitor a message saying the form is not active yet and gives them the
   company email address instead. A success message can only appear when
   Web3Forms itself answers {"success": true} to a real submission.

   CHANGING THE INBOX LATER
   Get a new key for the new address and replace it below.
   ========================================================================== */

const FORM_CONFIG = {
  // >>> PASTE THE WEB3FORMS ACCESS KEY BETWEEN THESE QUOTES <<<
  accessKey: "a0329acf-0755-406d-bc6b-82fd81d1d804",

  endpoint: "https://api.web3forms.com/submit",
  subject: "New project request — Bluener website",
  fromName: "Bluener Technologies website",

  // Minimum seconds between page load and submit before a message is treated
  // as a bot. A real visitor reads the form first.
  minSeconds: 4
};
