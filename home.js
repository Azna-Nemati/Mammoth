// Home page only: the walk through the city, the page that loses its ads, and the message check.
(function () {
  "use strict";
  var M = window.Mammoth, $ = M.$, all = M.all, rel = M.rel, calm = M.calm;
  var sheet = window.innerWidth <= 700 ? M.sheets.mid : M.sheets.big;   // the small windows use the same pictures as the big mammoth
  M.goods.src = "goods.webp"; M.thumbs.src = "thumbs.webp";

  // ============================================================
  //  1. The walk. The mammoth's place decides how much of the
  //     city has turned into forest.
  // ============================================================
  var pops = all(".pop");
  M.Ride($("stage"), {
    high: function (W, H) { return Math.min(H * (W < 700 ? .33 : .55), W * .74); },
    stop: function (W) { return W < 700 ? .5 : .44; },
    grip: function (W) { return W <= 1100 ? .09 : .06; },
    move: function (x, wide, W) {
      pops.forEach(function (p) { p.classList.toggle("down", x + wide * .3 > parseFloat(p.style.getPropertyValue("--l")) / 100 * W); });
    }
  });

  // ============================================================
  //  2. Sunset: a page loses its ads. It plays by itself until
  //     the visitor uses the switch.
  // ============================================================
  (function () {
    var box = $("clean"), win = $("win"), rig = $("rig"), power = $("power"), cur = $("cur"), num = $("num"), badge = $("badge");
    var kinds = all("b", $("kinds")), mb = new M.Box($("box1"), sheet), snowfall = new M.Flakes(70);
    var script = new M.Line(), work = new M.Line(), mine = false, started = false, tilt = [1, -3], aim = [1, -3];
    var junk = [], count = [0, 0, 0], paper = win.querySelector(".paper"), water = null, shot = false, wide = 0;

    function on() { return win.dataset.on === "true"; }
    function shown() { return all(".j", win).filter(function (j) { return getComputedStyle(j).display !== "none"; }); }
    function tell() {
      var n = count[0] + count[1] + count[2];
      num.textContent = on() ? n : "Off"; badge.textContent = n;
      kinds.forEach(function (k, i) { k.textContent = count[i]; });
      $("numSay").innerHTML = on() ? "blocked<br>on this page" : "ads and trackers<br>can load";
      $("siteSay").textContent = on() ? "Protected" : "Not protected";
    }
    // Takes pictures of the page, with and without ads, so the water can move them
    function shoot() {
      if (!water) water = new M.Waves(win);
      var owl = paper.querySelector("figure img");
      shot = false;
      if (!water.gl || water.live || !M.goods.naturalWidth || !M.thumbs.naturalWidth || !owl.naturalWidth) return;
      junk = shown();
      var was = win.dataset.on, gone = junk.map(function (el) { return el.classList.contains("gone"); }), k = Math.min(2, window.devicePixelRatio || 1);
      box.classList.remove("busy"); rig.classList.add("freeze", "flat");
      win.dataset.on = "false"; junk.forEach(function (el) { el.classList.remove("gone", "melt"); });
      var H = win.getBoundingClientRect(), P = paper.getBoundingClientRect(), pops = junk.filter(function (el) { return el.classList.contains("popw"); });
      var rect = { left: P.left - 84, top: P.top - 26, width: P.width + 118, height: P.height + 66 };
      var parts = junk.map(function (el) {
        var r = el.getBoundingClientRect(), pop = pops.indexOf(el) >= 0, h = pop ? r.height : Math.min(r.height, P.bottom - r.top);
        return { x: r.left - rect.left, y: r.top - rect.top, w: r.width, h: h, img: M.picture([el], { left: r.left, top: r.top, width: r.width, height: h }, k) };
      });
      var before = M.picture([paper].concat(pops), rect, k), paint = document.createElement("canvas"), pen = paint.getContext("2d");
      paint.width = before.width; paint.height = before.height;
      parts.forEach(function (q) { pen.drawImage(q.img, q.x * k, q.y * k, q.w * k, q.h * k); });
      win.dataset.on = "true"; junk.forEach(function (el) { el.classList.add("gone"); });
      water.load({ x: rect.left - H.left, y: rect.top - H.top, w: rect.width, h: rect.height }, [P.left - rect.left, P.top - rect.top, P.right - rect.left, P.bottom - rect.top], before, M.picture([paper], rect, k), paint, parts);
      win.dataset.on = was; junk.forEach(function (el, i) { el.classList.toggle("gone", gone[i]); }); void win.offsetWidth;
      rig.classList.remove("freeze", "flat"); shot = true;
    }
    function set(want, first) {
      if (want === on() && !first) return;
      work.clear(); if (water) water.stop();
      win.dataset.on = String(want); power.setAttribute("aria-checked", String(want)); mb.set(want); count = [0, 0, 0];
      junk = shown();
      if (!want) {
        junk.forEach(function (j, i) { j.style.setProperty("--i", i); j.classList.remove("gone", "melt"); });
        box.classList.remove("busy"); void win.offsetWidth; box.classList.add("busy"); tell();
        return;
      }
      tell();
      if (!calm && !shot) shoot();
      box.classList.remove("busy");
      var add = function (el) { count[el.dataset.k === "ads" ? 0 : 2]++; tell(); };
      if (calm) { junk.forEach(function (el) { el.classList.add("gone"); add(el); }); count[1] = 3; tell(); return; }
      if (shot) { // the clean page is ready under the water
        var r = rel(power, rig);
        rig.classList.add("freeze"); junk.forEach(function (el) { el.classList.add("gone"); }); void win.offsetWidth;
        water.parts.forEach(function (q, i) { q.on = function () { add(junk[i]); }; });
        water.start([r.x + r.w / 2, r.y + r.h / 2], st.w <= 700 ? 560 : 740, [1, .96, .91], st.w <= 700 ? 0 : 130);
        requestAnimationFrame(function () { rig.classList.remove("freeze"); });
      } else junk.forEach(function (el, i) { // a simple fade for browsers that cannot draw the water
        work.at(120 + i * 130, function () { el.classList.add("melt"); add(el); });
        work.at(620 + i * 130, function () { el.classList.add("gone"); el.classList.remove("melt"); });
      });
      [0, 1, 2].forEach(function (i) { work.at(420 + i * 330, function () { count[1]++; tell(); }); });   // three hidden trackers
    }

    function point(x, y, press) { cur.style.transform = "translate(" + x + "px," + y + "px) scale(" + (press ? .82 : 1) + ")"; cur.classList.toggle("press", !!press); }
    function click(want) {
      var r = rel(power, box); point(r.x + r.w * .5, r.y + r.h * .55, true);
      script.at(130, function () { point(r.x + r.w * .5, r.y + r.h * .55); set(want); });
    }
    function toSwitch() { var r = rel(power, box); cur.classList.add("show"); point(r.x + r.w * .5, r.y + r.h * .55); }
    function away() { var r = rel(win, box); point(r.x + r.w * .62, r.y + r.h * .74); }
    function play() {
      script.clear(); set(false, true); away();
      script.at(1750, function () { if (!shot) shoot(); }).at(2300, toSwitch).at(3350, function () { click(true); }).at(4700, away)
        .at(9800, toSwitch).at(10850, function () { click(false); }).at(11300, play2);
    }
    function play2() { away(); script.at(1500, function () { if (!shot) shoot(); }).at(2100, toSwitch).at(3150, function () { click(true); }).at(4500, away).at(9600, toSwitch).at(10650, function () { click(false); }).at(11100, play2); }

    var st = M.Stage(box, $("fx1"), function (dt, s) {
      if (!started && dt) { started = true; play(); }
      if (!mine && !M.paused) script.step(dt);
      work.step(dt); mb.step(dt); if (water) water.step(s.real);
      tilt[0] += (aim[0] - tilt[0]) * Math.min(1, dt * 4); tilt[1] += (aim[1] - tilt[1]) * Math.min(1, dt * 4);
      rig.style.setProperty("--rx", tilt[0].toFixed(2) + "deg"); rig.style.setProperty("--ry", tilt[1].toFixed(2) + "deg");
      snowfall.draw(M.paused ? 0 : dt, s, .9);
    }, function (s) {
      if (s.w !== wide) { wide = s.w; shot = false; if (water) water.stop(); }
    });
    box.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = box.getBoundingClientRect(); aim = [1.6 - (e.clientY - r.top) / r.height * 2.4, -5 + (e.clientX - r.left) / r.width * 5.5];
    });
    power.addEventListener("click", function () { mine = true; script.clear(); cur.classList.remove("show"); if (!started) started = true; set(!on()); });
    if (calm) { junk = shown(); tell(); }
  })();

  // ============================================================
  //  3. Night sky: Mammoth reads a message. The examples play by
  //     themselves until the visitor starts.
  // ============================================================
  M.Letter($("catch"), { show: true, sheet: sheet });
})();
