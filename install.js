// Install page: a small drawing that shows where to click in each browser.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SURE = "The browser asks one time if you are sure.", PIN = "Press the puzzle piece, then the pin beside Mammoth. Now you always see it.";
  var CH = "chromewebstore.google.com", OK = "Add extension";
  // the blue button, the address, the button in the question, then the words of the three steps
  var G = {
    chrome:  ["Add to Chrome", CH, OK, 'Press "Add to Chrome"', "The blue button is on the store page.", 'Press "Add extension"', SURE, "Pin the mammoth", PIN],
    firefox: ["Add to Firefox", "addons.mozilla.org", "Add", 'Press "Add to Firefox"', "The blue button is on the store page.", 'Press "Add"', SURE, "Pin the mammoth", 'Press the puzzle piece, then the small wheel beside Mammoth, then "Pin to Toolbar".'],
    edge:    ["Get", CH, OK, "Press the blue button", 'It says "Get" or "Add to Chrome". If Edge shows a line about other stores, press "Allow" there first.', 'Press "Add extension"', SURE, "Show the mammoth", "Press the puzzle piece, then the eye beside Mammoth. Now you always see it."],
    brave:   ["Add to Brave", CH, OK, 'Press "Add to Brave"', "The blue button is on the store page.", 'Press "Add extension"', SURE, "Pin the mammoth", PIN],
    opera:   ["Add to Opera", CH, OK, 'Press "Add to Opera"', "The blue button is on the store page.", 'Press "Add extension"', SURE, "Pin the mammoth", "Press the cube near the address, then the pin beside Mammoth. Now you always see it."]
  };
  var gd = $("gd"), cur = $("gdCur"), steps = Array.prototype.slice.call(document.querySelectorAll("#todo button")), picks = Array.prototype.slice.call(document.querySelectorAll("#pick button"));
  var auto = true, seen = false, timers = [];

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function to(el) { var a = el.getBoundingClientRect(), b = gd.getBoundingClientRect(); cur.style.transform = "translate(" + (a.left - b.left + a.width * .55) + "px," + (a.top - b.top + a.height * .6) + "px)"; }
  function press() { cur.classList.add("press"); later(170, function () { cur.classList.remove("press"); }); }
  function mark(n) { steps.forEach(function (b, i) { b.setAttribute("aria-current", i === n - 1 ? "step" : "false"); }); }

  function play(n) { // shows one step, and then the next one when nobody has clicked
    stop(); mark(n); gd.dataset.step = n; gd.classList.remove("open", "wheel", "done");
    if (calm) { gd.classList.toggle("open", n === 3); to(n === 1 ? $("gdAdd") : n === 2 ? $("gdOk") : $("gdPinB")); return; }
    if (n < 3) { later(250, function () { to(n === 1 ? $("gdAdd") : $("gdOk")); }); later(1350, press); later(1650, function () { if (auto) play(n + 1); else if (n === 1) gd.dataset.step = 2; }); return; }
    later(250, function () { to($("gdPuz")); }); later(1350, press); later(1500, function () { gd.classList.add("open"); });
    later(1900, function () { to($("gdPinB")); }); later(3000, press); later(3150, function () { if (gd.dataset.b === "firefox") gd.classList.add("wheel"); else gd.classList.add("done"); });
    if (gd.dataset.b === "firefox") { later(3500, function () { to(gd.querySelector("em")); }); later(4500, press); later(4650, function () { gd.classList.add("done"); }); }
    later(8200, function () { if (auto) play(1); });
  }
  function browser(b) {
    var t = G[b]; if (!t) return;
    gd.dataset.b = b; $("gdAdd").textContent = t[0]; $("gdUrl").textContent = t[1]; $("gdOk").textContent = t[2];
    steps.forEach(function (s, i) { s.querySelector("b").textContent = t[3 + i * 2]; s.querySelector("span").textContent = t[4 + i * 2]; });
    picks.forEach(function (p) { p.setAttribute("aria-pressed", String(p.dataset.g === b)); });
  }
  picks.forEach(function (p) { p.addEventListener("click", function () { browser(p.dataset.g); auto = true; play(1); }); });
  steps.forEach(function (s, i) { s.addEventListener("click", function () { auto = false; play(i + 1); }); });
  browser(window.MAMMOTH_BROWSER || "chrome"); mark(1);
  new IntersectionObserver(function (e) { // it moves only while you can see it
    var on = e[e.length - 1].isIntersecting;
    if (on && !seen) play(1); else if (!on) { stop(); }
    seen = on;
  }, { threshold: .35 }).observe(gd);

  $("copy").addEventListener("click", function () {
    var say = $("copySay"), url = "https://mammothblocker.com";
    function shown() { say.textContent = "The address is mammothblocker.com"; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say.textContent = "Copied."; }, shown); else shown();
  });
})();
