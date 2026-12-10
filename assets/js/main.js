/* ==========================================================================
   BLUENER TECHNOLOGIES — main.js
   Language switching (persisted across pages), navigation, and the contact
   form. Extends the original starter script.
   ========================================================================== */

(function () {
  "use strict";

  var html = document.documentElement;
  var lang = html.getAttribute("lang") === "ar" ? "ar" : "en";
  var pageKey = document.body ? document.body.getAttribute("data-page") : null;

  /* ------------------------------------------------------------ language */

  function t(key) {
    var table = translations[lang] || translations.en;
    return table[key] !== undefined ? table[key] : (translations.en[key] || "");
  }

  function applyLanguage(next) {
    lang = next === "ar" ? "ar" : "en";
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (value) el.innerHTML = value;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-ph"));
      if (value) el.setAttribute("placeholder", value);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-aria"));
      if (value) el.setAttribute("aria-label", value);
    });
    document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-content"));
      if (value) el.setAttribute("content", value);
    });

    if (pageKey) {
      var titleKey = "title" + pageKey;
      if (translations[lang][titleKey]) document.title = translations[lang][titleKey];
      var descKey = "desc" + pageKey;
      var meta = document.querySelector('meta[name="description"]');
      if (meta && translations[lang][descKey]) meta.setAttribute("content", translations[lang][descKey]);
    }

    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });

    html.classList.remove("i18n-pending");
    document.dispatchEvent(new CustomEvent("bluener:lang", { detail: lang }));
  }

  /* Each page names its counterpart in the other language on <html>:
     data-alt-ar on the English pages, data-alt-en on the Arabic ones. The
     switch follows that link, so choosing Arabic on /services.html lands on
     /ar/services.html rather than reloading the same page in Arabic. A page
     with no counterpart falls back to switching in place. */
  function counterpartHref(target) {
    var href = html.getAttribute("data-alt-" + target) ||
      (document.body && document.body.getAttribute("data-alt-" + target));
    if (!href) return null;
    var query = "";
    try {
      var params = new URLSearchParams(location.search);
      params.delete("lang");
      query = params.toString();
    } catch (e) {}
    var hash = location.hash || "";
    if (query) href += (href.indexOf("?") > -1 ? "&" : "?") + query;
    return href + hash;
  }

  // Set when the visitor presses EN. It is a session flag, not a stored
  // preference: it only keeps the Arabic suggestion bar out of the way for
  // someone who chose English on purpose, and it never decides a language.
  var CHOSE_EN_KEY = "bluener-chose-en";

  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-lang-btn");
      if (target === "en") {
        try { sessionStorage.setItem(CHOSE_EN_KEY, "1"); } catch (e) {}
      }
      var href = target === lang ? null : counterpartHref(target);
      if (href) {
        location.href = href;
        return;
      }
      applyLanguage(target);
    });
  });

  /* ------------------------------------ Arabic suggestion on English pages */

  // A visitor whose browser asks for Arabic, landing on an English page, is
  // offered the same page in Arabic. It is only a suggestion: it never
  // redirects, it never touches the address, and it stays out of the served
  // HTML entirely. Dismissing it is remembered with one flag, which is not a
  // language preference: the address still decides the language.
  var HINT_KEY = "bluener-ar-hint";

  (function () {
    if (lang !== "en") return;
    var arabicHref = html.getAttribute("data-alt-ar");
    if (!arabicHref) return;

    var wantsArabic = false;
    try {
      var tags = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ""];
      wantsArabic = Array.prototype.some.call(tags, function (tag) {
        return /^ar\b/i.test(String(tag));
      });
    } catch (e) {}
    if (!wantsArabic) return;

    try {
      if (localStorage.getItem(HINT_KEY) === "1") return;
    } catch (e) {}
    try {
      if (sessionStorage.getItem(CHOSE_EN_KEY) === "1") return;
    } catch (e) {}

    // The only people who see this bar are the ones whose browser asks for
    // Arabic, so it speaks Arabic. The English strings stay in the dictionary
    // in case the condition is ever widened.
    var hint = translations.ar || {};
    var bar = document.createElement("div");
    bar.className = "lang-hint";
    bar.setAttribute("lang", "ar");
    bar.setAttribute("dir", "rtl");
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", hint.langHintRegion || "اقتراح اللغة");

    var text = document.createElement("p");
    text.textContent = hint.langHint || "هذه الصفحة متاحة بالعربية أيضًا.";

    var go = document.createElement("button");
    go.type = "button";
    go.className = "lang-hint-go";
    go.textContent = "العربية";
    go.setAttribute("aria-label", hint.langHintGo || "عرض هذه الصفحة بالعربية");

    var close = document.createElement("button");
    close.type = "button";
    close.className = "lang-hint-close";
    close.setAttribute("aria-label", hint.langHintClose || "إغلاق");
    close.innerHTML = "&#215;";

    go.addEventListener("click", function () {
      var href = counterpartHref("ar") || arabicHref;
      if (href) location.href = href;
    });

    close.addEventListener("click", function () {
      try { localStorage.setItem(HINT_KEY, "1"); } catch (e) {}
      var next = bar.nextElementSibling;
      bar.parentNode.removeChild(bar);
      if (next && next.focus) next.focus();
    });

    bar.appendChild(text);
    bar.appendChild(go);
    bar.appendChild(close);
    document.body.insertBefore(bar, document.body.firstChild);
  })();

  /* --------------------------------------------------------- mobile menu */

  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileNav.classList.contains("open")) {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------- year */

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* -------------------------------------------------------------- reveal */

  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) { el.classList.add("in"); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      revealItems.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ---------------------------------------------------------------- form */

  var form = document.getElementById("projectForm");

  if (form) {
    // Keep the hidden field and the config constant in step, so the key lives
    // in exactly one place: FORM_CONFIG.accessKey in config.js.
    var keyField = form.querySelector('input[name="access_key"]');
    if (keyField) keyField.value = FORM_CONFIG.accessKey || "";

    var statusBox = document.getElementById("formStatus");
    var submitBtn = document.getElementById("formSendBtn") || form.querySelector('button[type="submit"]');
    var loadedAt = Date.now();
    var sending = false;

    var setStatus = function (kind, htmlText) {
      if (!statusBox) return;
      statusBox.className = "form-status show " + kind;
      statusBox.innerHTML = htmlText;
    };

    var clearStatus = function () {
      if (!statusBox) return;
      statusBox.className = "form-status";
      statusBox.innerHTML = "";
    };

    var fieldWrap = function (input) {
      return input.closest(".field") || input.parentNode;
    };

    var setError = function (input, messageKey) {
      var wrap = fieldWrap(input);
      wrap.classList.add("invalid");
      input.setAttribute("aria-invalid", "true");
      var box = wrap.querySelector(".field-error");
      if (box) {
        box.textContent = messageKey ? t(messageKey) : "";
        box.setAttribute("data-error-key", messageKey || "");
      }
    };

    var clearError = function (input) {
      var wrap = fieldWrap(input);
      wrap.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      var box = wrap.querySelector(".field-error");
      if (box) { box.textContent = ""; box.removeAttribute("data-error-key"); }
    };

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

    var validate = function () {
      var invalid = [];
      var name = form.elements.name;
      var email = form.elements.email;
      var service = form.elements.service;
      var message = form.elements.message;

      [name, email, service, message].forEach(clearError);

      if (!name.value.trim() || name.value.trim().length < 2) { setError(name, "errName"); invalid.push(name); }
      if (!EMAIL_RE.test(email.value.trim())) { setError(email, "errEmail"); invalid.push(email); }
      if (!service.value) { setError(service, "errService"); invalid.push(service); }
      if (!message.value.trim() || message.value.trim().length < 12) { setError(message, "errMessage"); invalid.push(message); }

      if (invalid.length) {
        invalid[0].focus();
        return false;
      }
      return true;
    };

    ["name", "email", "service", "message"].forEach(function (fieldName) {
      var input = form.elements[fieldName];
      if (!input) return;
      input.addEventListener("input", function () { clearError(input); });
      input.addEventListener("change", function () { clearError(input); });
    });

    // The send runs from a click on a plain button, not from a native form
    // submit. Some static hosts attach their own document-level submit handler
    // that fires before this form's own handler and swallows the message into
    // the host's inbox instead of emailing it to the company address. With a
    // type="button" control no submit event is ever raised, so the message can
    // only go where this script sends it.
    var handleSend = function (event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (sending) return;
      clearStatus();

      if (!validate()) return;

      // Bot check: the hidden honeypot only a script would fill. There is no
      // speed test here on purpose: a real visitor who fills the form quickly
      // (autofill, or someone testing the page) must never be turned away.
      var honey = form.elements.website;
      if (honey && honey.value) {
        setStatus("err", escapeHtml(t("botText")));
        return;
      }

      // No access key yet: say so plainly. Never a success message.
      if (!FORM_CONFIG.accessKey) {
        setStatus("err", escapeHtml(t("inactiveTitle")) + " " + escapeHtml(t("inactiveText")) + " " + mailtoLink());
        return;
      }

      var email = form.elements.email.value.trim();

      // A short reference the client can quote. Made here in the browser: the
      // mail service returns no reference of its own, so we never claim one.
      var reference = makeReference();

      var payload = {
        access_key: FORM_CONFIG.accessKey,
        subject: FORM_CONFIG.subject,
        from_name: FORM_CONFIG.fromName,
        replyto: email,
        name: form.elements.name.value.trim(),
        email: email,
        company: form.elements.company ? form.elements.company.value.trim() : "",
        service: form.elements.service.value,
        message: form.elements.message.value.trim(),
        botcheck: honey && honey.value ? honey.value : "",
        page: location.href,
        reference: reference
      };

      sending = true;
      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-busy", "true");
      var idleLabel = submitBtn.innerHTML;
      submitBtn.innerHTML = escapeHtml(t("formSending"));

      fetch(FORM_CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            // Web3Forms answers {"success": true} only when it accepted the message.
            if (!response.ok || data.success !== true) {
              throw new Error((data && data.message) || ("HTTP " + response.status));
            }
            return data;
          });
        })
        .then(function () {
          form.reset();
          setStatus("ok", "<strong>" + escapeHtml(t("okTitle")) + "</strong><br>"
            + escapeHtml(t("okRefLabel")) + ": <bdi dir=\"ltr\">" + escapeHtml(reference) + "</bdi><br>"
            + escapeHtml(t("okText").replace("{window}", t("replyWindow"))));
          if (statusBox) statusBox.scrollIntoView({ block: "center", behavior: "smooth" });
        })
        .catch(function (error) {
          setStatus("err", "<strong>" + escapeHtml(t("errTitle")) + "</strong><br>" + escapeHtml(t("errText")) + " " + mailtoLink());
          if (window.console && console.warn) console.warn("Bluener form:", error && error.message);
        })
        .then(function () {
          sending = false;
          submitBtn.classList.remove("is-loading");
          submitBtn.disabled = false;
          submitBtn.removeAttribute("aria-busy");
          submitBtn.innerHTML = idleLabel || escapeHtml(t("formSubmit"));
        });
    };

    if (submitBtn) submitBtn.addEventListener("click", handleSend);

    // Enter inside a field still sends, but never through a native submit.
    form.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" || event.target.tagName === "TEXTAREA") return;
      event.preventDefault();
      handleSend(event);
    });

    // Belt and braces: if a submit event is raised by anything else, keep it
    // here and send it ourselves.
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopPropagation();
      handleSend(event);
    });
    window.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    // Keep the submit label and any visible error text in the current language.
    document.addEventListener("bluener:lang", function () {
      if (!sending && submitBtn && !submitBtn.classList.contains("is-loading")) {
        submitBtn.innerHTML = escapeHtml(t("formSubmit"));
      }
      document.querySelectorAll(".field-error").forEach(function (box) {
        var key = box.getAttribute("data-error-key");
        if (key) box.textContent = t(key);
      });
    });
  }

  function makeReference() {
    // BLN-XXXX-XX: short enough to read over the phone, random enough not to collide.
    var stamp = Date.now().toString(36).toUpperCase().slice(-4);
    var salt = "";
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (var i = 0; i < 2; i += 1) {
      salt += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    return "BLN-" + stamp + "-" + salt;
  }

  function mailtoLink() {
    var address = FORM_CONFIG.email || "1bluener@gmail.com";
    return '<a href="mailto:' + address + '">' + escapeHtml(address) + "</a>";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }


  /* ------------------------------------------- language on request links */

  // A visitor who reads the site in Arabic and asks for a similar project
  // should land on the contact form in Arabic, even if that browser has never
  // stored a choice. Every "request a similar project" link carries the
  // current language, so this works for every card without per-card wiring.
  var requestLinks = document.querySelectorAll("a.project-request");

  var paintRequestLang = function (current) {
    Array.prototype.forEach.call(requestLinks, function (a) {
      var href = a.getAttribute("href");
      if (!href) return;
      var hashAt = href.indexOf("#");
      var hash = hashAt > -1 ? href.slice(hashAt) : "";
      var rest = hashAt > -1 ? href.slice(0, hashAt) : href;
      var qAt = rest.indexOf("?");
      var base = qAt > -1 ? rest.slice(0, qAt) : rest;
      var query = qAt > -1 ? rest.slice(qAt + 1) : "";
      var params = new URLSearchParams(query);
      params.set("lang", current);
      a.setAttribute("href", base + "?" + params.toString() + hash);
    });
  };

  paintRequestLang(lang);
  document.addEventListener("bluener:lang", function (e) {
    paintRequestLang(e && e.detail ? e.detail : lang);
  });

  /* --------------------------------------------- language on book-a-call */

  // The booking button opens WhatsApp with the message already written. Which
  // message depends on the language the visitor is reading, so the link is
  // rebuilt whenever the language changes.
  var bookLinks = document.querySelectorAll("a[data-book-call]");

  var paintBookCall = function (current) {
    Array.prototype.forEach.call(bookLinks, function (a) {
      var url = current === "en" ? a.getAttribute("data-book-en") : a.getAttribute("data-book-ar");
      if (url) a.setAttribute("href", url);
    });
  };

  paintBookCall(lang);
  document.addEventListener("bluener:lang", function (e) {
    paintBookCall(e && e.detail ? e.detail : lang);
  });

  /* ------------------------------------- chat button over the price table */

  // On a phone the price table becomes a stack of cards, and the floating
  // chat button would sit on top of the rows as they scroll past. Hide it
  // while the pricing section is on screen, on small screens only.
  var priceSection = document.getElementById("pricing");
  var waFloat = document.querySelector(".wa-float");

  if (priceSection && waFloat && "IntersectionObserver" in window) {
    var narrow = window.matchMedia("(max-width: 600px)");
    var watcher = new IntersectionObserver(function (entries) {
      Array.prototype.forEach.call(entries, function (entry) {
        if (!narrow.matches) { waFloat.classList.remove("is-hidden"); return; }
        waFloat.classList.toggle("is-hidden", entry.isIntersecting);
      });
    }, { threshold: 0.02 });
    watcher.observe(priceSection);
    if (narrow.addEventListener) {
      narrow.addEventListener("change", function () { waFloat.classList.remove("is-hidden"); });
    }
  }

  /* ------------------------------------------- similar-project prefill */

  // contact.html?project=<slug> arrives with the message already written and a
  // line naming the project. The project list lives in config.js, so a new
  // portfolio project needs one entry there and one link on its card.
  var contextBox = document.getElementById("formContext");
  var contextText = document.getElementById("formContextText");
  var contextClear = document.getElementById("formContextClear");
  var messageField = form ? form.elements.message : null;

  if (contextBox && contextText && contextClear && messageField &&
      typeof PROJECT_CONFIG !== "undefined" && PROJECT_CONFIG && PROJECT_CONFIG.projects) {
    var paramName = PROJECT_CONFIG.param || "project";
    var projectSlug = null;
    try {
      projectSlug = new URLSearchParams(location.search).get(paramName);
    } catch (e) {
      projectSlug = null;
    }
    var project = projectSlug ? PROJECT_CONFIG.projects[projectSlug] : null;

    if (project) {
      var projectEdited = false;

      var paintProject = function () {
        var name = (project.name && (project.name[lang] || project.name.en)) || "";
        var sentence = (project.message && (project.message[lang] || project.message.en)) || "";
        contextText.textContent = t("similarNote").replace("{name}", name);
        if (!projectEdited) messageField.value = sentence;
        contextBox.hidden = false;
      };

      paintProject();

      // The service is chosen once, on arrival. It is never re-applied on a
      // language change, and the visitor can change it like any other field.
      var serviceField = form.elements.service;
      if (project.service && serviceField) serviceField.value = project.service;

      messageField.addEventListener("input", function () { projectEdited = true; });

      document.addEventListener("bluener:lang", function () {
        if (!contextBox.hidden) paintProject();
      });

      contextClear.addEventListener("click", function () {
        messageField.value = "";
        projectEdited = false;
        contextBox.hidden = true;
        // Put the service back only if the visitor left it on the project's own
        // choice; a different choice of theirs is left alone.
        if (project.service && form.elements.service && form.elements.service.value === project.service) {
          form.elements.service.value = "";
        }
        try {
          var url = new URL(location.href);
          url.searchParams.delete(paramName);
          history.replaceState(null, "", url.pathname + url.search + url.hash);
        } catch (e) {}
        messageField.focus();
      });
    }
  }

  /* --------------------------------------------------- anchor landing */

  // A CTA like contact.html#project-form should put the form itself under the
  // reader's eyes, not the top of the page. Browsers jump to the hash before
  // fonts and images settle, which can leave the target halfway down; land on
  // it again once everything has loaded.
  if (location.hash && location.hash.length > 1) {
    var anchorTarget = null;
    try { anchorTarget = document.querySelector(location.hash); } catch (e) { anchorTarget = null; }
    if (anchorTarget) {
      var landOnTarget = function () {
        anchorTarget.scrollIntoView({ block: "start" });
      };
      if (document.readyState === "complete") {
        setTimeout(landOnTarget, 60);
      } else {
        window.addEventListener("load", function () { setTimeout(landOnTarget, 60); });
      }
    }
  }

  /* -------------------------------------------------------------- start */

  applyLanguage(lang);
})();
