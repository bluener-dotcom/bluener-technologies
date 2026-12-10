/* Bluener Technologies — site settings.

   PROJECT_CONFIG lists the projects a visitor can ask for a similar one of.
   Every portfolio card links to contact.html?project=<slug>, and the form
   reads the name and the opening message for that slug from here, so a new
   card needs one entry in this list and one link on the card.

   FORM_CONFIG holds the contact form settings. The access key is a public
   identifier for the company inbox, not a secret: Web3Forms uses it to route
   each submission. Change it only if the inbox changes.
*/

const PROJECT_CONFIG = {
  param: "project",

  projects: {
    edupath: {
      name: { en: "EduPath Academy", ar: "أكاديمية EduPath" },
      // Must match the value of an <option> in the contact form's service list.
      service: "Web Development",
      message: {
        en: "Hello, I would like a project similar to EduPath Academy. Here is what I have in mind: ",
        ar: "مرحبًا، أرغب في مشروع مشابه لمشروع أكاديمية EduPath. وهذا ما أفكر فيه: "
      }
    },
    "nool-store": {
      name: { en: "Nool Store", ar: "متجر نُول" },
      // Must match the value of an <option> in the contact form's service list.
      service: "E-commerce Solutions",
      message: {
        en: "Hello, I would like a project similar to the Nool Store demo. Here is what I have in mind: ",
        ar: "مرحبًا، أرغب في مشروع مشابه لنموذج متجر نُول. وهذا ما أفكر فيه: "
      }
    },
    "nool-admin": {
      name: { en: "the Nool admin dashboard", ar: "لوحة تحكم نُول" },
      // Must match the value of an <option> in the contact form's service list.
      service: "Web Development",
      message: {
        en: "Hello, I would like a project similar to the Nool admin dashboard demo. Here is what I have in mind: ",
        ar: "مرحبًا، أرغب في مشروع مشابه لنموذج لوحة تحكم نُول. وهذا ما أفكر فيه: "
      }
    },
    "zulal": {
      name: { en: "the Zulal landing page demo", ar: "صفحة «زُلال» التجريبية" },
      // Must match the value of an <option> in the contact form's service list.
      service: "Web Development",
      message: {
        en: "Hello, I would like a project similar to the Zulal landing page demo. Here is what I have in mind: ",
        ar: "مرحبًا، أرغب في مشروع مشابه لصفحة «زُلال» التجريبية. وهذا ما أفكر فيه: "
      }
    }
  }
};

const FORM_CONFIG = {
  accessKey: "a0329acf-0755-406d-bc6b-82fd81d1d804",
  endpoint: "https://api.web3forms.com/submit",
  subject: "New project request — Bluener website",
  fromName: "Bluener Technologies website",
};
