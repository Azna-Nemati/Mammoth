// Mammoth Blocker website, used by every page. No trackers, no cookies.

// ============================================================
//  STORE LINKS: paste a link here when a store approves Mammoth.
//  Every install button on the site changes by itself.
// ============================================================
var STORE_LINKS = {
  chrome:  "https://chromewebstore.google.com/detail/mammoth-blocker/gmgoffbjajmljpafilgnaefbpbagkpln",
  firefox: "https://addons.mozilla.org/firefox/addon/mammoth-blocker/",
  edge:    ""
};

(function () {
  "use strict";
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- phone menu ----------
  var btn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Close" : "Menu";
  }
  if (btn && menu) {
    btn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); }
    });
  }

  // ---------- which browser is this? ----------
  // Edge, Brave and Opera can use the Chrome Web Store too.
  var ua = navigator.userAgent, id = "chrome";
  if (/Firefox\//.test(ua)) id = "firefox";
  else if (/Edg\//.test(ua)) id = "edge";
  else if (/OPR\//.test(ua)) id = "opera";
  else if (navigator.brave) id = "brave";
  var link = function (b) { return STORE_LINKS[b] || STORE_LINKS.chrome; };
  var phone = /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

  window.MAMMOTH_BROWSER = id;   // the Install page starts with this one
  all("[data-b]").forEach(function (a) { a.href = link(a.dataset.b); });
  all("[data-pc]").forEach(function (el) { el.hidden = !phone; });   // phones: say that it is for computers
  if (!phone) all("[data-get]").forEach(function (a) { a.href = link(id); a.rel = "noopener"; a.removeAttribute("data-next"); });
})();
