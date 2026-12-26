// Features page: a working copy of the Mammoth window. Its switches change the example page beside it.
(function () {
  "use strict";
  var M = window.Mammoth, $ = M.$, all = M.all, rel = M.rel, calm = M.calm;
  M.goods.src = "goods.webp"; M.kinds.src = "kinds.webp";

  // The seven kinds of junk, like in the settings of the extension. The last one is off until you want it.
  var KINDS = [["Ads", "ad", true], ["Trackers", "tracker", true], ["Social buttons", "button", true], ["Fingerprinting", "script", true], ["Cryptomining", "script", true], ["Scam networks", "pop-up", true], ["Cookie pop-ups", "pop-up", false]];
  var LEFT = ["ads", "trackers", "the Like button", "the script that reads your computer", "the coin digger", "the fake gift", "the cookie pop-up", "chatty Bob"];

  var win = $("tw"), paper = $("tp"), power = $("tPower"), site = $("tSite"), say = $("twSay"), num = $("tNum"), badge = $("tBadge"), box = $("tryIn"), root = $("tBox");
  var mb = new M.Box(root), junk = all(".j", paper), water = null, mine = false, started = false, script = new M.Line(), work = new M.Line();
  var on = false, here = true, own = false, use = KINDS.map(function (k) { return k[2]; });

  // What a page can read from this browser. It is only shown to the visitor and is not sent anywhere.
  (function () {
    var ua = navigator.userAgent, os = /Windows/.test(ua) ? "Windows" : /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : "Linux", zone = "", lang = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop().replace(/_/g, " "); lang = new Intl.DisplayNames(["en"], { type: "language" }).of(navigator.language.split("-")[0]); } catch (e) { lang = navigator.language || ""; }
    $("fp").textContent = [os, screen.width + " x " + screen.height, lang, zone].filter(Boolean).join(", ");
  })();

  function shown() { return junk.filter(function (j) { return getComputedStyle(j).display !== "none"; }); }
  function stopped(j) { var k = +j.dataset.k; return on && here && (k === 7 ? own : use[k]); }
  function count(k) { return shown().filter(function (j) { return +j.dataset.k === k; }).length; }

  // the list of switches
  var rows = KINDS.map(function (k, i) {
    var li = document.createElement("li"), pic = document.createElement("i"), t = document.createElement("span"), b = document.createElement("b"), s = document.createElement("small"), sw = document.createElement("button");
    pic.className = "kind"; pic.style.setProperty("--c", i); b.textContent = k[0]; t.append(b, s);
    sw.className = "switch s"; sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-label", k[0]);
    sw.addEventListener("click", function () { take(); use[i] = !use[i]; change(sw); });
    li.append(pic, t, sw); $("tList").appendChild(li);
    return { li: li, pic: pic, say: s, sw: sw };
  });

  function tell() {
    var hit = shown().filter(stopped), rest = [], n = hit.length;
    root.dataset.on = String(on && here); win.dataset.on = String(on && here);
    power.setAttribute("aria-checked", String(on)); site.setAttribute("aria-checked", String(here));
    num.textContent = !on ? "Off" : n; badge.textContent = n;
    $("tNumSay").innerHTML = !on ? "everything<br>can load" : here ? "stopped<br>on this page" : "resting on<br>this website";
    $("tSiteSay").textContent = !on ? "Not protected" : here ? "Protected" : "Mammoth rests here";
    rows.forEach(function (r, i) {
      var c = count(i), off = !(on && here && use[i]);
      r.sw.setAttribute("aria-checked", String(use[i])); r.li.classList.toggle("free", off);
      r.say.textContent = c + " " + KINDS[i][1] + (c === 1 ? "" : "s") + (off ? (c === 1 ? " is here" : " are here") : " stopped");
    });
    root.classList.toggle("rest", !(on && here));
    shown().forEach(function (j) { if (!stopped(j) && rest.indexOf(+j.dataset.k) < 0) rest.push(+j.dataset.k); });
    rest = rest.sort().map(function (k) { return LEFT[k]; });
    say.textContent = !rest.length ? "The page is clean. Only the weather is left." : rest.length > 3 ? "The page is full of junk. Turn Mammoth on." : "Still on the page: " + rest.join(", ").replace(/, ([^,]*)$/, " and $1") + ".";
  }

  // Hides or shows the junk after a switch moved. from: the switch, the water starts there
  function change(from) {
    var list = shown(), go = list.filter(function (j) { return stopped(j) && !j.classList.contains("gone"); }), come = list.filter(function (j) { return !stopped(j) && j.classList.contains("gone"); });
    work.clear(); if (water) water.stop();
    mb.set(on && here); tell();
    junk.forEach(function (j) { j.classList.remove("melt"); });
    box.classList.add("freeze"); box.classList.remove("busy");
    if (go.length && !calm && wave(go, from)) { /* the water takes them */ }
    else if (go.length && !calm) go.forEach(function (j, i) { work.at(80 + i * 70, function () { j.classList.add("melt"); }); work.at(580 + i * 70, function () { j.classList.add("gone"); j.classList.remove("melt"); }); });
    else go.forEach(function (j) { j.classList.add("gone"); });
    junk.forEach(function (j) { j.classList.remove("come"); });
    come.forEach(function (j, i) { j.style.setProperty("--i", i); j.classList.remove("gone"); j.classList.add("come"); });
    void box.offsetWidth; box.classList.remove("freeze");
  }
  function wave(go, from) {
    if (!water) water = new M.Waves(win);
    if (!water.gl || !M.goods.naturalWidth || !M.kinds.naturalWidth) return false;
    var H = win.getBoundingClientRect(), P = paper.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
    if (P.bottom < 70 || P.top > window.innerHeight) return false;                  // nobody can see the page now
    var rect = { left: P.left, top: P.top, width: P.width, height: P.height }, before = M.picture([paper], rect, k), paint = document.createElement("canvas"), pen = paint.getContext("2d");
    paint.width = before.width; paint.height = before.height;
    var parts = go.map(function (el) {
      var r = el.getBoundingClientRect(), h = Math.min(r.height, P.bottom - r.top), q = { x: r.left - P.left, y: r.top - P.top, w: r.width, h: h };
      if (h > 0) pen.drawImage(M.picture([el], { left: r.left, top: r.top, width: r.width, height: h }, k), q.x * k, q.y * k, q.w * k, q.h * k);
      return q;
    });
    go.forEach(function (j) { j.classList.add("gone"); });
    water.load({ x: P.left - H.left, y: P.top - H.top, w: P.width, h: P.height }, [0, 0, P.width, P.height], before, M.picture([paper], rect, k), paint, parts);
    var r = rel(from, win), x = r.x + r.w / 2, y = r.y + r.h / 2, near = Math.hypot(x - Math.max(0, Math.min(x, P.width)), y - Math.max(P.top - H.top, Math.min(y, H.height)));
    water.start([x, y], P.width < 600 ? 620 : 800, [1, .98, .95], Math.max(0, near - 20));
    return true;
  }

  function take() { if (!mine) { mine = true; script.clear(); } }
  power.addEventListener("click", function () { take(); on = !on; change(power); });
  site.addEventListener("click", function () { take(); here = !here; change(site); });
  $("tOwn").addEventListener("submit", function (e) {
    e.preventDefault(); take();
    var d = $("tOwnIn").value.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split("/")[0].replace(/^www\./, ""), note = $("tOwnSay");
    if (own) { own = false; note.textContent = ""; $("tOwnDo").textContent = "Block"; change($("tOwnDo")); return; }
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) { note.textContent = "Type a website name, like chatty-bob.example"; return; }
    if (d !== "chatty-bob.example") { note.textContent = d + " is not on this page. Try chatty-bob.example"; return; }
    own = true; note.textContent = on ? "Bob is blocked now, on every website." : "Bob is blocked. Now turn Mammoth on."; $("tOwnDo").textContent = "Undo"; change($("tOwnDo"));
  });

  M.Stage(box, $("tFx"), function (dt, s) {
    if (!started && dt) { started = true; script.at(1500, function () { on = true; change(power); }); }   // it turns on one time by itself
    if (!mine) script.step(dt);
    work.step(dt); mb.step(dt); if (water) water.step(s.real);
  });
  tell();
  if (calm) { on = true; change(power); }
})();
