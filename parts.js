// Mammoth Blocker website: the parts that move, shared by several pages.
// Plain JavaScript. No libraries, no trackers, nothing loaded from other companies.
window.Mammoth = (function () {
  "use strict";
  var M = { paused: false };                // paused: the visitor pressed a pause button
  var calm = M.calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = M.$ = function (id) { return document.getElementById(id); };
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rel(el, box) {
    var a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  }

  // ============================================================
  //  The walking mammoth
  // ============================================================

  // 30 pictures of one full step. "stride" is how far a step goes, as a part of the picture width, so the feet do not slide.
  function Sheet(src, first, w, h) {
    this.src = src; this.firstSrc = first; this.w = w; this.h = h; this.n = 30; this.cols = 6;
    this.foot = .94; this.mid = .47; this.stride = .384; this.all = null; this.one = null; this.subs = [];
  }
  Sheet.prototype.load = function (fn) {
    var self = this;
    if (fn) { if (this.pic()) fn(); this.subs.push(fn); }
    if (this.busy) return this; this.busy = true;
    function get(src, key) { if (!src) return; var i = new Image(); i.onload = function () { self[key] = i; self.subs.forEach(function (f) { f(); }); }; i.src = src; }
    get(this.firstSrc, "one"); get(this.src, "all");
    return this;
  };
  Sheet.prototype.pic = function () { return this.all || this.one; };
  Sheet.prototype.draw = function (c, W, H, walked, wide) { // returns false until a picture is here
    var img = this.pic(), f = ((Math.floor(walked / (wide * this.stride) * this.n) % this.n) + this.n) % this.n;
    if (!img) return false;
    if (!this.all) f = 0;
    if (c.f === f && c.src === img) return true;
    c.f = f; c.src = img; c.clearRect(0, 0, W, H);
    c.drawImage(img, this.all ? f % this.cols * this.w : 0, this.all ? Math.floor(f / this.cols) * this.h : 0, this.w, this.h, 0, 0, W, H);
    return true;
  };
  var BIG = new Sheet("walk.webp", "walk-1.webp", 760, 588), MID = new Sheet("walk-m.webp", "walk-m-1.webp", 420, 325);
  M.sheets = { big: BIG, mid: MID, box: new Sheet("walk-s.webp", "", 300, 232) };
  M.sheets.box.n = 15; M.sheets.box.cols = 5;

  // The big mammoth that the visitor can pull left and right. Its place is given to the page as "--x",
  // so the picture behind it can change there.
  // o.high: how high it is, o.stop: where it stops first, o.grip: how high the arrows are, o.move: called when it moves
  M.Ride = function (stage, o) {
    var beast = stage.querySelector(".beast"), snow = stage.querySelector(".puffs"), reins = stage.querySelector(".reins"), hint = stage.querySelector(".hint"), grip = stage.querySelector(".grip");
    var bctx = beast.getContext("2d"), sctx = snow.getContext("2d"), sheet = window.innerWidth <= 700 ? MID : BIG;
    var W = 0, H = 0, bw = 0, bh = 0, dpr = 1, x = null, goal = 0, walked = 0, last = 0, running = false, visible = true, held = false, byUser = false, flakes = [];

    function size() {
      var r = stage.getBoundingClientRect(), old = W;
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (sheet === MID && window.innerWidth > 700) sheet = BIG.load(draw);   // a small window became big: get the sharp pictures
      bh = o.high(W, H); bw = bh * sheet.w / sheet.h;
      beast.width = Math.round(bw * dpr); beast.height = Math.round(bh * dpr); bctx.f = -1;
      beast.style.width = bw + "px"; beast.style.height = bh + "px";
      snow.width = Math.round(W * dpr); snow.height = Math.round(H * dpr);
      if (x !== null && old) { x *= W / old; goal *= W / old; }
      place();
    }
    function draw() { if (!sheet.draw(bctx, beast.width, beast.height, walked, bw) && sheet === BIG) MID.draw(bctx, beast.width, beast.height, walked, bw); }
    function place() {
      if (x === null) return;
      beast.style.transform = "translate3d(" + (x - bw * sheet.mid) + "px," + (bh * (1 - sheet.foot)) + "px,0)";
      stage.style.setProperty("--x", x.toFixed(1) + "px");
      grip.style.transform = "translate3d(" + (x - bw * .05) + "px," + -(H * o.grip(W) + bh * .36) + "px,0)";
      if (o.move) o.move(x, bw, W);
      draw();
    }
    function puff(speed) {
      if (calm || Math.random() > .55) return;
      var side = Math.random() < .5 ? -.24 : .2;
      flakes.push({ x: x + bw * (side + Math.random() * .12), y: H * (o.ground || .95) - Math.random() * 6, vx: -speed * (.05 + Math.random() * .15) + (Math.random() - .5) * 40, vy: -30 - Math.random() * 70, r: 2 + Math.random() * 6, life: 1 });
    }
    function tick(t) {
      var dt = Math.min((t - last) / 1000, .05); last = t;
      var gap = goal - x, v = 0;
      if (Math.abs(gap) > .5) {
        var top = bw * (byUser ? (Math.abs(gap) > bw * .5 ? .66 : .42) : o.pace || .27);
        v = Math.sign(gap) * Math.min(top, Math.abs(gap) * 3 + 14);
        var step = Math.abs(v * dt) > Math.abs(gap) ? gap : v * dt;
        x += step; walked += step;
        puff(v);
        place();
      }
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, W, H);
      flakes = flakes.filter(function (p) { return p.life > 0; });
      flakes.forEach(function (p) {
        p.vy += 150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.5;
        sctx.globalAlpha = Math.max(p.life, 0) * .9;
        sctx.fillStyle = "#fff";
        sctx.beginPath(); sctx.arc(p.x, p.y, p.r, 0, 6.3); sctx.fill();
      });
      if (visible && (Math.abs(goal - x) > .5 || flakes.length)) requestAnimationFrame(tick);
      else running = false;
    }
    function go() { if (!running && visible && x !== null) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
    function walkTo(px, byHand) {
      goal = Math.max(W * .02, Math.min(W * .98, px));
      reins.value = Math.round(goal / W * 100);
      if (calm) { x = goal; place(); } else go();
      if (byHand) { byUser = true; hint.classList.add("off"); grip.classList.remove("show"); }
    }
    stage.addEventListener("pointerdown", function (e) {
      if (e.target === reins || (e.pointerType === "mouse" && e.button !== 0) || e.target.closest("a, button")) return;
      held = true; stage.classList.add("held"); stage.setPointerCapture(e.pointerId);
      walkTo(e.clientX - stage.getBoundingClientRect().left, true);
      e.preventDefault();
    });
    stage.addEventListener("pointermove", function (e) { if (held) walkTo(e.clientX - stage.getBoundingClientRect().left, true); });
    ["pointerup", "pointercancel"].forEach(function (n) { stage.addEventListener(n, function () { held = false; stage.classList.remove("held"); }); });
    reins.addEventListener("input", function () { walkTo(W * reins.value / 100, true); });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) go(); }).observe(stage);
    window.addEventListener("resize", size);

    size();
    sheet.load(function () {
      if (x !== null) { draw(); return; }
      var end = W * o.stop(W);
      if (calm) { x = end; goal = end; place(); grip.classList.add("show"); return; }
      x = W * .08; goal = x; place();
      walkTo(end);
      setTimeout(function () { if (!byUser) grip.classList.add("show"); }, 1500);
      // Show the move two times: a small step to the right and back. It stops when the visitor takes over.
      if (o.once) return;
      [6500, 15000].forEach(function (ms) {
        setTimeout(function () {
          if (byUser || !visible || document.hidden) return;
          walkTo(goal + W * .07);
          setTimeout(function () { if (!byUser) walkTo(W * o.stop(W)); }, 1700);
        }, ms);
      });
    });
  };

  // A small walking mammoth
  function Walker(canvas, height, sheet) {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    this.k = canvas; this.c = canvas.getContext("2d"); this.d = 0; this.sheet = sheet; this.h = height; this.w = height * sheet.w / sheet.h;
    canvas.width = Math.round(this.w * d); canvas.height = Math.round(height * d);
    canvas.style.width = this.w + "px"; canvas.style.height = height + "px"; this.c.imageSmoothingQuality = "high";
    var self = this; sheet.load(function () { self.go(0); });
  }
  Walker.prototype.go = function (px) { this.d += px; this.sheet.draw(this.c, this.k.width, this.k.height, this.d, this.w); };   // px: how far it walked

  // The Mammoth window: turn it on and the mammoth walks and cleans the city
  function Box(root, sheet) {
    this.root = root; this.wide = root.clientWidth || 318; this.on = false;
    this.m = new Walker(root.querySelector(".mb-beast"), 116, sheet || M.sheets.box);
    this.x = this.wide * .2; this.goal = this.x; this.put();
  }
  Box.prototype.put = function () {
    this.m.k.style.transform = "translateX(" + (this.x - this.m.w * .47) + "px)";
    this.root.style.setProperty("--bx", (this.x < this.wide * .23 ? -20 : this.x + (this.on && this.x > this.wide * .7 ? this.wide : 0)) + "px");
  };
  Box.prototype.set = function (on) { this.on = on; this.root.dataset.on = String(on); this.goal = this.wide * (on ? .74 : .2); if (calm) { this.x = this.goal; this.put(); this.m.go(0); } };
  Box.prototype.step = function (dt) {
    var gap = this.goal - this.x;
    if (Math.abs(gap) > .5) { var v = Math.sign(gap) * Math.min(this.wide * .62, Math.abs(gap) * 5 + 12) * dt; if (Math.abs(v) > Math.abs(gap)) v = gap; this.x += v; this.m.go(v); this.put(); }
    else this.m.go(0);
  };

  // ============================================================
  //  Tools for the scenes
  // ============================================================
  // A clock that stands still when the scene is not on the screen
  function Line() { this.t = 0; this.q = []; }
  Line.prototype.at = function (ms, fn) { this.q.push({ t: this.t + ms, fn: fn }); return this; };
  Line.prototype.clear = function () { this.q = []; };
  Line.prototype.step = function (dt) {
    this.t += dt * 1000;
    for (;;) {
      var k = -1;
      for (var i = 0; i < this.q.length; i++) if (this.q[i].t <= this.t && (k < 0 || this.q[i].t < this.q[k].t)) k = i;
      if (k < 0) return;
      this.q.splice(k, 1)[0].fn();
    }
  };

  // One canvas over one scene. It draws only while people can see it.
  function Stage(box, canvas, frame, layout) {
    var s = { w: 0, h: 0, on: false, run: false, last: 0, t: 0, box: box, ctx: canvas.getContext("2d") };
    s.size = function () {
      var w = box.clientWidth, h = box.clientHeight, d = Math.min(window.devicePixelRatio || 1, 1.5);
      if (w !== s.w || h !== s.h) {
        s.w = w; s.h = h;
        canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
        s.ctx.setTransform(d, 0, 0, d, 0, 0);
      }
      if (layout) layout(s);
      if (calm) s.once();
    };
    s.once = function () { s.ctx.clearRect(0, 0, s.w, s.h); frame(0, s); };
    function loop(t) {
      if (!s.on || document.hidden) { s.run = false; return; }
      s.real = Math.min((t - s.last) / 1000, .14); s.last = t; var dt = Math.min(s.real, .04); s.t += dt;
      s.ctx.clearRect(0, 0, s.w, s.h);
      frame(dt, s);
      requestAnimationFrame(loop);
    }
    s.go = function () { if (!calm && s.on && !s.run) { s.run = true; s.last = performance.now(); requestAnimationFrame(loop); } };
    new IntersectionObserver(function (e) { s.on = e[e.length - 1].isIntersecting; s.go(); }, { rootMargin: "60px" }).observe(box);
    document.addEventListener("visibilitychange", s.go);
    new ResizeObserver(s.size).observe(box);
    s.size();
    return s;
  }

  // Soft falling snow
  var dot = document.createElement("canvas"); dot.width = dot.height = 32;
  (function () {
    var c = dot.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "#fff"); g.addColorStop(.35, "#fffc"); g.addColorStop(1, "#fff0"); c.fillStyle = g; c.fillRect(0, 0, 32, 32);
  })();
  function Flakes(n) { this.a = []; for (var i = 0; i < n; i++) this.a.push({ x: Math.random(), y: Math.random(), r: rnd(1.6, 5.5), v: rnd(18, 46), p: Math.random() * 6 }); }
  Flakes.prototype.draw = function (dt, s, alpha) {
    var c = s.ctx;
    this.a.forEach(function (f) {
      f.y += f.v * f.r / 3.5 * dt / s.h; f.p += dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      c.globalAlpha = alpha * (f.r > 4 ? .75 : 1);
      c.drawImage(dot, f.x * s.w + Math.sin(f.p) * 14 - f.r, f.y * s.h - f.r, f.r * 2, f.r * 2);
    });
    c.globalAlpha = 1;
  };

  // ============================================================
  //  Liquid waves. Clear water rolls from the Mammoth switch over
  //  the page, one wave after another. The ads move like paint on
  //  the water and flow away. Behind the waves the page is clean.
  // ============================================================

  var goods = M.goods = new Image(), thumbs = M.thumbs = new Image(), kinds = M.kinds = new Image();
  // Draws parts of the page into a picture, so the water can move them
  function picture(els, area, k) {
    var cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.width = Math.max(2, Math.round(area.width * k)); cv.height = Math.max(2, Math.round(area.height * k)); c.scale(k, k);
    var clear = "rgba(0, 0, 0, 0)";
    function path(x, y, w, h, r) { c.beginPath(); if (c.roundRect && r.some(function (v) { return v > 0; })) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function sprite(img, sx, sy, sw, sh, x, y, w, h) { if (img.complete && img.naturalWidth) c.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
    function box(n) {
      var cs = getComputedStyle(n), r = n.getBoundingClientRect(), x = r.left - area.left, y = r.top - area.top, w = r.width, h = r.height;
      if (cs.visibility === "hidden" || !w || !h) return;
      var rad = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map(function (s) { return Math.min(parseFloat(cs["border" + s + "Radius"]) || 0, w / 2, h / 2); });
      var bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0, bl = parseFloat(cs.borderLeftWidth) || 0;
      if (bt && bl) { // a frame on all sides
        c.save(); if (n.classList.contains("popw")) { c.shadowColor = "#1a102a59"; c.shadowBlur = 30 * k; c.shadowOffsetY = 16 * k; }
        path(x, y, w, h, rad); c.fillStyle = cs.borderTopColor; c.fill(); c.restore();
        x += bl; y += bt; w -= bl * 2; h -= bt + bb;
      }
      if (n.nodeName === "MARK") { // marked words in the message
        Array.prototype.forEach.call(n.getClientRects(), function (q) { c.fillStyle = n.className ? "#ffe6a6" : "#ffc2c9"; c.fillRect(q.left - area.left, q.top - area.top, q.width, q.height); c.fillStyle = n.className ? "#e39a00" : "#d0182a"; c.fillRect(q.left - area.left, q.bottom - area.top, q.width, 3); });
        return;
      }
      if (cs.backgroundColor !== clear) { path(x, y, w, h, rad); c.fillStyle = cs.backgroundColor; c.fill(); }
      if (!bl && bb) { c.fillStyle = cs.borderBottomColor; if (cs.borderBottomStyle === "double") { c.fillRect(x, y + h - bb, w, bb / 3); c.fillRect(x, y + h - bb / 3, w, bb / 3); } else c.fillRect(x, y + h - bb, w, bb); }
      if (!bl && bt) { c.fillStyle = cs.borderTopColor; c.fillRect(x, y, w, bt); }
      if (n.dataset.c) { var q = n.dataset.c.split(","), gw = goods.naturalWidth / 3, gh = goods.naturalHeight / 2; sprite(goods, q[0] * gw, q[1] * gh, gw, gh, x, y, w, h); }
      else if (n.dataset.n) { var g = n.dataset.n.split(","), nw = kinds.naturalWidth / 7, nh = kinds.naturalHeight / 2; sprite(kinds, g[0] * nw, g[1] * nh, nw, nh, x, y, w, h); }
      else if (n.dataset.t) { var tw = thumbs.naturalWidth / 3; sprite(thumbs, n.dataset.t * tw, 0, tw, thumbs.naturalHeight, x, y, w, h); }
      else if (n.nodeName === "IMG" && n.naturalWidth) { // same cut as object-fit: cover
        var s = Math.max(w / n.naturalWidth, h / n.naturalHeight), o = cs.objectPosition.split(" "), iw = w / s, ih = h / s;
        sprite(n, (n.naturalWidth - iw) * parseFloat(o[0]) / 100, (n.naturalHeight - ih) * parseFloat(o[1]) / 100, iw, ih, x, y, w, h);
      } else if (n.nodeName === "S") { // the small x
        c.strokeStyle = "#fff"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + 1, y + 1); c.lineTo(x + w - 1, y + h - 1); c.moveTo(x + w - 1, y + 1); c.lineTo(x + 1, y + h - 1); c.stroke();
      }
    }
    function words(n) {
      var el = n.parentNode, cs = getComputedStyle(el), m, re = /\S+/g, range = document.createRange(), color = cs.color;
      if (cs.visibility === "hidden" || el.nodeName === "TEXTAREA" || el.classList.contains("sr")) return;
      if (el.closest(".msg-hl")) color = "#10261c";                   // the words of the message sit in the text box above
      c.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; c.fillStyle = color;
      if ("fontStretch" in c) { var st = parseFloat(cs.fontStretch); c.fontStretch = st >= 120 ? "expanded" : st >= 106 ? "semi-expanded" : "normal"; }
      function put(from, to) {
        range.setStart(n, from); range.setEnd(n, to);
        var list = range.getClientRects(), r = list[0], s = n.data.slice(from, to); if (!r || !r.width) return;
        if (list.length > 1 && to - from > 1) { // a long number can break into two lines
          for (var i = from + 1; i < to; i++) { range.setStart(n, i); range.setEnd(n, i + 1); var q = range.getClientRects()[0]; if (q && q.top > r.top + 4) { put(from, i); put(i, to); return; } }
        }
        var t = c.measureText(s), up = t.fontBoundingBoxAscent || r.height * .77, down = t.fontBoundingBoxDescent || r.height * .23;
        c.save(); c.translate(r.left - area.left, r.top - area.top + up * r.height / (up + down)); c.scale(r.width / t.width, 1); c.fillText(s, 0, 0);
        if (cs.textDecorationLine === "underline") c.fillRect(0, 4, t.width + (/\S/.test(n.data.slice(to)) ? c.measureText(" ").width + 1 : 0), 1.5);
        c.restore();
      }
      while ((m = re.exec(n.data))) put(m.index, m.index + m[0].length);
    }
    els.forEach(function (el) {
      var cut = getComputedStyle(el).overflow === "hidden", b = el.getBoundingClientRect(), w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), n = el;
      c.save(); if (cut) { c.beginPath(); c.rect(b.left - area.left, b.top - area.top, b.width, b.height); c.clip(); }
      while (n) { if (n.nodeType === 1) box(n); else if (/\S/.test(n.data)) words(n); n = w.nextNode(); }
      c.restore();
    });
    return cv;
  }

  var QUAD = "#version 300 es\nin vec2 q;uniform vec2 area;out vec2 P;void main(){P=q*area;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}";
  var WATER = "#version 300 es\nprecision highp float;in vec2 P;out vec4 o;" +
    // a: page with ads, b: clean page, k: only the ads (the paint), z: noise. page: its left, top, right, bottom.
    // pool: 1 when the water also shows where there is no page
    "uniform sampler2D a,b,k,z;uniform vec2 area,org;uniform vec4 page;uniform vec3 sky;uniform float R,t,S,pool;" +
    "vec4 at(sampler2D s,vec2 p){return textureLod(s,p/area,0.);}" +
    "vec4 no(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return textureLod(z,(i+f+.5)/256.,0.);}" +
    "vec2 fb(vec2 v){return no(v).rg*.55+no(v*2.1+7.).rg*.30+no(v*4.3+19.).rg*.15;}" +
    // how far the water has passed here, in pixels. The front is not a perfect circle.
    "float behind(vec2 p){vec2 v=p-org;float d=length(v);vec2 e=v/max(d,1.);p/=S;return (R-d)/S+(no(e*2.3+t*.2).r-.5)*60.+(no(p*.0062+vec2(t*.5,-t*.3)).g-.5)*120.+(no(p*.016-t*.6).b-.5)*28.;}" +
    // round waves, one after another, each one lower than the last
    "float roll(float x){float c=.5+.5*cos((x-48.)*.0462);return smoothstep(-6.,48.,x)*exp(-max(x,0.)/620.)*(1.-smoothstep(480.,800.,x))*c*c;}" +
    // height of the water. The waves also come back from the bottom of the page and cross the others
    "vec2 high(vec2 p){float x=behind(p),w=smoothstep(0.,60.,x)*(1.-smoothstep(480.,800.,x)),y=(R-length(p-vec2(org.x,2.*page.w-org.y)))/S;p/=S;" +
    "return vec2(14.*roll(x)+w*(6.*roll(y)+2.6*no(p*.015+vec2(t*.7,-t*.5)).r+1.4*no(p*.030-vec2(t*.6,t*1.1)).g+.8*no(p*.046+vec2(-t*1.4,t*.9)).b),x);}" +
    "float line(float v){return 1.-abs(v*2.-1.);}" +
    "void main(){vec2 v=P-org;float d=length(v),far=(R-d)/S;" +
    "if(far<-155.){o=at(a,P);return;}if(far>910.){o=at(b,P);return;}" +   // nothing happens here yet, or no more
    "float h=2.5*S;vec2 H=high(P),n=vec2(high(P+vec2(h,0.)).x,high(P+vec2(0.,h)).x)/2.5-H.x/2.5;" +   // slope of the water
    "float x=H.y,q=max(x,0.),top=roll(x),wet=smoothstep(0.,40.,q)*(1.-smoothstep(430.,790.,q));vec2 dir=v/max(d,1.),off=n*26.*S;" +
    // the page, seen through the water. A wave makes it bigger, like a lens
    "vec2 lo=page.xy+1.,hi=page.zw-1.;float solid=at(b,P).a;" +
    "vec4 B=vec4(at(b,clamp(P+off*1.12,lo,hi)).r,at(b,clamp(P+off,lo,hi)).g,at(b,clamp(P+off*.88,lo,hi)).b,1.)*solid,c=mix(at(a,P),B,smoothstep(-3.,9.,x));" +
    // the ads are paint on the water. The waves carry it away, pull it long and make it thin
    "vec2 w=P/S*.0085,sw=fb(w+vec2(3.,t*.3))-.5;" +
    "vec2 from=P-dir*200.*S*pow(smoothstep(0.,700.,q),1.2)-sw*300.*S*smoothstep(30.,560.,q)+off*1.2;" +
    "float pull=150.*S*smoothstep(40.,430.,q),soft=log2(max(1.,22.*S*smoothstep(40.,460.,q)*float(textureSize(k,0).x)/area.x));" +
    "vec4 K=vec4(0.);for(int i=0;i<6;i++)K+=textureLod(k,(from-(dir+sw*1.6)*pull*(float(i)/5.-.35))/area,soft);K/=6.;" +
    "vec2 u=vec2(atan(v.y,-v.x)*8.,(d/S-t*200.)*.005)+sw*2.;float thin=no(u).r*.62+no(u*2.3+5.).g*.38,th=smoothstep(30.,560.,q)*1.5-.22-top*.10;" +
    "K*=(1.-smoothstep(thin-.30,thin+.30,th))*step(0.,x)*step(page.y,P.y)*max(solid,smoothstep(.02,.4,textureLod(k,P/area,5.).a));" +
    "vec3 ink=K.rgb/max(K.a,.001);ink=clamp(mix(vec3(dot(ink,vec3(.3,.6,.1))),ink,1.25),0.,1.);" +
    "c=vec4(mix(c.rgb*(1.-K.a)+K.rgb,c.rgb*mix(vec3(1.),ink,K.a),smoothstep(50.,330.,q)*solid*.85),c.a*(1.-K.a)+K.a);" +
    // water where there is no page: dark and clear
    "vec4 g=no(P*.02/S+t);vec2 m=min(P,area-P)+(g.a-.5)*26.;float own=pool*wet*smoothstep(4.,44.,min(m.x,m.y)),deep=.30+.45*top;" +
    "c+=vec4(vec3(.13,.45,.60)*deep,deep)*own*(1.-c.a);vec4 white=vec4(max(c.a,own)),light=white*vec4(sky,1.);" +
    // the water itself: deeper color in the high waves, light from the sky, moving light lines on the ground
    "c.rgb*=mix(vec3(1.),vec3(.56,.84,.93),wet*(.34+.66*top));" +
    "vec3 N=normalize(vec3(-n*1.7,1.));float lit=dot(N,vec3(-.62,-.60,1.))-1.;" +
    "c.rgb*=1.+min(lit,0.)*vec3(.66,.42,.30);c=mix(c,light,clamp(lit*2.6,0.,.75)*mix(.5,1.,c.a));" +
    "u=(P/S+off*2.)*.018+sw*1.4;float net=line(no(u+vec2(t*.5,t*.2)).r)*line(no(u*1.31+vec2(-t*.4,t*.45)+11.).g);" +
    "c=mix(c,white,min(pow(net,6.)*1.6,1.)*.75*wet);c=mix(c,light,pow(top,6.)*(.15+.75*g.r));" +
    "c=mix(c,light,pow(max(dot(N,vec3(-.184,-.286,.940)),0.),160.)*.55*smoothstep(.04,.2,length(n)));" +
    // the first edge of the water
    "c.rgb*=1.-exp(-pow((x+12.)/12.,2.))*.13;o=mix(c,light,exp(-pow((x-6.)/5.,2.))*(.35+.55*g.g));}";

  function Waves(host) {
    var cv = document.createElement("canvas"); cv.className = "gl"; cv.setAttribute("aria-hidden", "true"); cv.hidden = true; host.appendChild(cv);
    this.cv = cv; this.live = false; this.tex = [];
    var gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    var p = gl.createProgram(), u = {}, i;
    try {
      [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, WATER]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
      gl.bindAttribLocation(p, 0, "q"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    } catch (e) { if (window.console) console.warn("Mammoth: no water here.", e.message); return; }
    gl.useProgram(p); ["a", "b", "k", "z", "area", "org", "page", "sky", "R", "t", "S", "pool"].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ["a", "b", "k", "z"].forEach(function (n, j) { gl.uniform1i(u[n], j); });
    this.gl = gl; this.u = u;
    // soft random spots, so the water never looks the same
    var spots = new Uint8Array(256 * 256 * 4); for (i = 0; i < spots.length; i++) spots[i] = Math.random() * 256;
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, spots);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    var self = this; cv.addEventListener("webglcontextlost", function () { self.gl = null; self.stop(); });
  }
  // area: the place of the canvas in its host. page: the page inside it. before, after, paint: pictures of it. parts: where the ads are.
  Waves.prototype.load = function (area, page, before, after, paint, parts) {
    var gl = this.gl, cv = this.cv, k = Math.min(window.devicePixelRatio || 1, 1.75);
    this.tex.forEach(function (t) { gl.deleteTexture(t); });
    this.full = [Math.round(area.w * k), Math.round(area.h * k)]; this.area = area; this.page = page; this.parts = parts;
    cv.style.cssText = "left:" + area.x + "px;top:" + area.y + "px;width:" + area.w + "px;height:" + area.h + "px";
    this.pool = after ? 0 : 1; if (!after) { after = document.createElement("canvas"); after.width = after.height = 2; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.tex = [before, after, paint].map(function (img, j) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, j === 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      if (j === 2) gl.generateMipmap(gl.TEXTURE_2D);   // soft copies, for paint that gets thin
      return t;
    });
  };
  // org: where the waves start. head: how far they already are, hidden behind the Mammoth window
  Waves.prototype.start = function (org, speed, sky, head) {
    var A = this.area, o = this.org = [org[0] - A.x, org[1] - A.y];
    function dist(x, y) { return Math.hypot(x - o[0], y - o[1]); }
    this.t = 0; this.speed = speed; this.sky = sky; this.head = head; this.slow = -2; this.S = Math.max(.6, Math.min(1, A.w / 1000));
    this.cv.width = this.full[0]; this.cv.height = this.full[1]; this.cv.hidden = false; this.live = true;
    this.end = Math.max(dist(0, 0), dist(A.w, 0), dist(0, A.h), dist(A.w, A.h)) + 800 * this.S;
    this.parts.forEach(function (p) { p.near = dist(Math.max(p.x, Math.min(o[0], p.x + p.w)), Math.max(p.y, Math.min(o[1], p.y + p.h))); p.told = false; });
    this.draw();
  };
  Waves.prototype.stop = function () { this.live = false; this.cv.hidden = true; };
  Waves.prototype.step = function (dt) {
    if (!this.live) return;
    // On a slow computer: draw fewer dots, so it still moves smoothly
    if (dt > .034) this.slow += dt > .07 ? 3 : 1;
    if (this.slow > 5 && this.cv.width > this.area.w * .5) { var f = Math.max(this.area.w * .5 / this.cv.width, Math.min(.8, Math.sqrt(.03 / dt))); this.slow = 0; this.cv.width = Math.round(this.cv.width * f); this.cv.height = Math.round(this.cv.height * f); }
    this.t += dt; this.draw();
    var R = this.R; this.parts.forEach(function (p) { if (!p.told && R > p.near + 40) { p.told = true; if (p.on) p.on(); } });
    if (R > this.end) this.stop();
  };
  Waves.prototype.draw = function () {
    var gl = this.gl, u = this.u, A = this.area; if (!gl) return;
    this.R = this.head + this.t * this.speed - 60 * this.S;
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(u.area, A.w, A.h); gl.uniform2fv(u.org, this.org); gl.uniform4fv(u.page, this.page); gl.uniform3fv(u.sky, this.sky); gl.uniform1f(u.R, this.R); gl.uniform1f(u.t, this.t + 3); gl.uniform1f(u.S, this.S); gl.uniform1f(u.pool, this.pool);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // Every pause button stops and starts all scenes
  var pauses = all("[data-pause]");
  function showPause() {
    pauses.forEach(function (b) { b.classList.toggle("stopped", M.paused); b.setAttribute("aria-label", M.paused ? "Play the moving pictures" : "Pause the moving pictures"); b.hidden = calm; });
    document.documentElement.classList.toggle("is-paused", M.paused);
  }
  pauses.forEach(function (b) { b.addEventListener("click", function () { M.paused = !M.paused; showPause(); }); });
  showPause();

  // ============================================================
  //  Reading a message. These are the same warning rules as in
  //  the extension (pagecheck.js). It runs here in the browser
  //  and sends nothing.
  // ============================================================
  var PHRASES = [
    [/\b(seed|recovery|secret) phrase\b|\bprivate key\b|\b12[- ]word\b/i, "danger", "Asks about a wallet seed phrase or private key. Real sites never need this."],
    [/\bgift ?cards?\b.{0,80}\b(pay|payment|send|buy)\b|\b(pay|payment|send|buy)\b.{0,80}\bgift ?cards?\b/i, "danger", "Talks about paying with gift cards, a classic scam sign."],
    [/\b(call|contact)\b.{0,40}\b(microsoft|apple|windows|support|help ?desk)\b.{0,60}\+?1?[\s(.-]*\d{3}[\s).-]*\d{3}[\s.-]*\d{4}/i, "danger", "Pushes you to call a \"support\" phone number."],
    [/\b(your )?(computer|pc|device) (is|has been) (infected|locked|blocked)\b|\bvirus(es)? (detected|found)\b/i, "danger", "Says your device is infected or locked. Websites can't know that."],
    [/\b(account|access) (will be|has been) (suspended|locked|closed|disabled)\b/i, "caution", "Threatens to lock or close your account."],
    [/\bverify your (account|identity|payment)\b|\bconfirm your (card|billing|payment)\b/i, "caution", "Asks you to verify your account or payment details."],
    [/\b(act|respond) (now|immediately)\b|\bwithin 24 hours\b|\bexpires? (today|in \d+ (minutes|hours))\b/i, "caution", "Uses time pressure (\"act now\", \"within 24 hours\")."],
    [/\b(you('ve| have)? won|claim your (prize|reward))\b|\bguaranteed (returns?|profit)\b|\bdouble your (money|crypto|bitcoin)\b/i, "caution", "Promises prizes or guaranteed money."],
  ];
  function read(text) {
    var RANK = { safe: 0, caution: 1, danger: 2 }, out = { level: "safe", hits: [] };
    PHRASES.forEach(function (r, n) {
      var m = r[0].exec(text); if (!m) return;
      if (RANK[r[1]] > RANK[out.level]) out.level = r[1];
      out.hits.push({ a: m.index, b: m.index + m[0].length, soft: r[1] !== "danger", why: r[2], n: n });
    });
    return out;
  }
  function paint(el, t, hits) { // colors the words that gave the scam away
    var cuts = [0, t.length], frag = document.createDocumentFragment();
    hits.forEach(function (h) { cuts.push(h.a, h.b); });
    cuts = cuts.filter(function (v, i) { return cuts.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
    for (var i = 0; i < cuts.length - 1; i++) {
      var hit = hits.filter(function (h) { return h.a <= cuts[i] && h.b >= cuts[i + 1]; }), s = t.slice(cuts[i], cuts[i + 1]);
      if (hit.length) { var m = document.createElement("mark"); m.textContent = s; if (hit.every(function (h) { return h.soft; })) m.className = "soft"; frag.appendChild(m); }
      else frag.appendChild(document.createTextNode(s));
    }
    el.textContent = ""; el.appendChild(frag);
  }
  M.read = read; M.paint = paint;

  // The message box and the Mammoth window beside it. o.show: play the examples until the visitor starts
  M.Letter = function (box, o) {
    var form = $("letter"), msg = $("msg"), hl = $("msgHl"), beam = $("beam"), res = $("res"), say = $("resSay"), list = $("resList"), tip = $("resTip"), from = $("fromSay");
    var mb = new Box($("box2"), o.sheet), water = null, wrap = $("letterW"), script = new Line(), mine = false, started = false, turn = 0, stars = [];
    var tricks = ["Secret wallet words", "Gift cards", "Fake support number", "Locked computer", "Locked account", "Verify your payment", "Hurry up", "Big prize"].map(function (t) {
      var i = document.createElement("i"); i.textContent = t; $("tricks").appendChild(i); return i;
    });
    var SHOW = [
      ["Unknown number", "Your computer has been locked. Call Microsoft support at 1-800-555-0142 right now."],
      ["New number", "Hi Grandma, I lost my phone. Can you buy two gift cards and send me the codes?"],
      ["The bakery", "Hi, this is Sam from the bakery. Your cake is ready. You can pick it up until six."],
      ["Prize office", "You have won a new phone! Claim your prize within 24 hours or it goes to somebody else."]
    ];
    function marks(hits) { paint(hl, msg.value, hits); hl.scrollTop = msg.scrollTop; }
    function wait(text, note) { res.dataset.level = "wait"; say.textContent = text; list.textContent = ""; tip.textContent = note; marks([]); tricks.forEach(function (t) { t.className = ""; }); }
    function reason(h) { tricks[h.n].className = "hit" + (h.soft ? " soft" : ""); var li = document.createElement("li"); li.textContent = h.why; if (list.children.length < 2) list.appendChild(li); }
    function verdict(r) {
      res.dataset.level = r.level;
      say.textContent = r.level === "danger" ? "This looks like a scam" : r.level === "caution" ? "Be careful with this one" : "No scam signs found";
      tip.textContent = r.level === "danger" ? "Do not call, pay or click. Ask someone you trust." : r.level === "caution" ? "Go to the real website yourself. Do not use the links in the message." : "That does not prove it is safe. If it asks for money, codes or passwords, stop.";
    }
    function check() { // the visitor's own message
      var t = msg.value.trim(); if (!t) { wait("Paste a message first", "Copy the text from an email, a chat or a web page."); return; }
      var r = read(msg.value); list.textContent = ""; tricks.forEach(function (t) { t.className = "look"; }); r.hits.forEach(reason); marks(r.hits); verdict(r);
    }
    function scan() { beam.classList.remove("run"); void beam.offsetWidth; beam.classList.add("run"); }
    function show() { // plays the examples one after another
      var ex = SHOW[turn++ % SHOW.length], text = ex[1], r = read(text), i;
      from.textContent = ex[0]; msg.value = ""; wait("Reading the message", "I read it here, on your computer.");
      form.classList.remove("gone"); form.classList.add("back");
      for (i = 1; i <= text.length; i++) (function (n) { script.at(500 + n * 27, function () { msg.value = text.slice(0, n); }); })(i);
      var t = 500 + text.length * 27 + 350;
      script.at(t, scan);
      tricks.forEach(function (el, k) { // looks for one trick after another
        var h = r.hits.filter(function (q) { return q.n === k; })[0];
        script.at(t + 150 + k * 190, function () { el.className = "look"; if (h) { marks(r.hits.filter(function (q) { return q.n <= k; })); reason(h); } });
      });
      t += 1950;
      script.at(t, function () { verdict(r); });
      script.at(t + 4300, function () {
        form.classList.remove("back");
        if (r.level !== "safe" && !calm) melt();
      });
      script.at(t + (r.level === "safe" ? 5000 : 6800), show);
    }
    function melt() { // the scam flows away with the water
      if (!water) water = new Waves(wrap);
      if (water.gl) {
        var b = form.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1), rect = { left: b.left - 46, top: b.top - 46, width: b.width + 92, height: b.height + 92 };
        var card = picture([form], rect, k);
        water.load({ x: -46, y: -46, w: rect.width, h: rect.height }, [0, 0, rect.width, rect.height], card, null, card, []);
        water.start([b.width + 150, b.height * .35], 640, [.93, .98, 1], 90);
      }
      form.classList.add("gone");
    }
    var st = Stage(box, box.querySelector(".fx"), function (dt, s) {
      if (!started && dt) { started = true; mb.set(true); if (!mine && o.show) show(); }
      if (!mine && !M.paused) script.step(dt);
      mb.step(dt);
      var c = s.ctx; stars.forEach(function (p) { c.globalAlpha = p.a * (.65 + .35 * Math.sin(s.t * p.v + p.x)); c.drawImage(dot, p.x * s.w, p.y * s.h, p.r, p.r); }); c.globalAlpha = 1;
      if (water) water.step(s.real);
    });
    for (var i = 0; i < 150; i++) stars.push({ x: Math.random(), y: Math.random(), r: rnd(1.5, 5), a: rnd(.35, 1), v: rnd(.4, 2) });
    function own() { if (mine) return; mine = true; script.clear(); if (water) water.stop(); beam.classList.remove("run"); form.classList.remove("gone", "back"); from.textContent = "Your message"; }
    msg.addEventListener("focus", function () { if (!mine) { own(); msg.value = ""; wait("Waiting for your message", "I read it here, on your computer."); } });
    msg.addEventListener("input", function () { if (msg.value.trim()) check(); else wait("Waiting for your message", "I read it here, on your computer."); });
    msg.addEventListener("scroll", function () { hl.scrollTop = msg.scrollTop; });
    $("mine").addEventListener("click", function () { own(); msg.value = ""; wait("Waiting for your message", "I read it here, on your computer."); msg.focus(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); own(); scan(); check(); });
    all("[data-try]", box).forEach(function (b) { // examples that the visitor can try
      b.addEventListener("click", function () { own(); from.textContent = b.dataset.from; msg.value = b.dataset.try; scan(); check(); });
    });
    if (!o.show) { mine = true; wait("Waiting for your message", "I read it here, on your computer."); }
    if (calm) { mb.set(true); if (o.show) { from.textContent = SHOW[0][0]; msg.value = SHOW[0][1]; check(); } st.once(); }
  };

  M.all = all; M.rnd = rnd; M.rel = rel; M.Line = Line; M.Stage = Stage; M.Flakes = Flakes; M.Walker = Walker; M.Box = Box; M.Waves = Waves; M.picture = picture;
  return M;
})();
