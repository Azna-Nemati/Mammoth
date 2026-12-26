// The page for lost addresses: a snowstorm over the picture.
(function () {
  "use strict";
  var M = window.Mammoth, flakes = [], i, n = window.innerWidth < 700 ? 130 : 300;
  for (i = 0; i < n; i++) flakes.push({ x: Math.random(), y: Math.random(), z: M.rnd(.35, 1), p: Math.random() * 6 });
  M.Stage(M.$("lost"), M.$("lostFx"), function (dt, s) {
    var c = s.ctx, wind = 1 + .45 * Math.sin(s.t * .7);
    c.strokeStyle = "#fff"; c.lineCap = "round";
    flakes.forEach(function (f) {
      var vx = -(460 + 420 * f.z) * wind * f.z, vy = (150 + 190 * f.z) * f.z;
      f.x += vx * dt / s.w; f.y += (vy + Math.sin(s.t * 2 + f.p) * 26) * dt / s.h;
      if (f.x < -.03) { f.x = 1.03; f.y = Math.random() * 1.1 - .1; } if (f.y > 1.03) { f.y = -.03; f.x = Math.random() * 1.2; }
      var x = f.x * s.w, y = f.y * s.h; c.globalAlpha = .35 + f.z * .6; c.lineWidth = 1.2 + f.z * 3.6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - vx * .014, y - vy * .014); c.stroke();
    });
    c.globalAlpha = 1;
  });
})();
