// Test-code forms: /join, /uk/join and the "Test for your class" card on the landing pages. A
// student types the code the teacher showed and is sent to the web app's student page
// (app.atomtranslate.com/t/CODE), which needs no account. A separate file, not an inline
// <script>, so the site-wide CSP in _headers can stay at script-src 'self'.
//
// Markup: <form data-join-form> with an <input name="code">, and an error element marked
// data-join-error inside the form or right after it. data-join-prefill on the form fills the
// input from ?code= in the address (not submitted automatically).
//
// The code format mirrors TestCodes.cs in AtomTranslateApi: 5 characters from an alphabet
// without 0/O, 1/I/L; case does not matter.
(function () {
  var APP = "https://app.atomtranslate.com/t/";
  var ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  var LENGTH = 5;

  // Accept the whole link too (a teacher may paste ".../t/AB3CD" into chat).
  function clean(value) {
    var v = String(value || "").trim();
    var m = v.match(/\/t\/([^/?#\s]+)/i);
    if (m) v = m[1];
    return v.replace(/[\s-]+/g, "").toUpperCase();
  }

  function isCode(code) {
    if (code.length !== LENGTH) return false;
    for (var i = 0; i < code.length; i++) if (ALPHABET.indexOf(code.charAt(i)) < 0) return false;
    return true;
  }

  function errorFor(form) {
    var inside = form.querySelector("[data-join-error]");
    if (inside) return inside;
    var next = form.nextElementSibling;
    return next && next.hasAttribute("data-join-error") ? next : null;
  }

  function bind(form) {
    var input = form.querySelector('input[name="code"]');
    if (!input) return;
    var errorEl = errorFor(form);

    input.addEventListener("input", function () {
      if (errorEl) errorEl.hidden = true;
      input.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var code = clean(input.value);
      if (!isCode(code)) {
        if (errorEl) errorEl.hidden = false;
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      window.location.assign(APP + encodeURIComponent(code));
    });

    if (form.hasAttribute("data-join-prefill")) {
      var fromUrl = new URLSearchParams(window.location.search).get("code");
      if (fromUrl) input.value = clean(fromUrl);
    }
  }

  var forms = document.querySelectorAll("form[data-join-form]");
  for (var i = 0; i < forms.length; i++) bind(forms[i]);
})();
