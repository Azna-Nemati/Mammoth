// What we block: the mammoth walks past seven kinds of junk, and everything behind it is frozen.
(function () {
  "use strict";
  var M = window.Mammoth, $ = M.$, all = M.all, items = all("li", $("seven")), pics = all(".kind", $("seven"));
  var AT = [.092, .229, .364, .5, .637, .772, .907];   // the middle of each thing in the picture

  pics.forEach(function (b, i) {
    b.style.setProperty("--c", i);
    b.addEventListener("click", function () { b.classList.toggle("cold"); });
  });
  // a wide screen: the mammoth does it
  M.Ride($("stage"), {
    high: function (W) { return W * .185; },
    stop: function () { return .885; },
    grip: function () { return .05; },
    pace: .7, once: true, ground: .93,
    move: function (x, wide, W) { items.forEach(function (li, i) { li.classList.toggle("on", x + wide * .35 > AT[i] * W); }); }   // the ice begins at its tusks
  });
  // a small screen: each picture freezes when it comes into view
  var seen = new IntersectionObserver(function (list) {
    list.filter(function (e) { return e.isIntersecting; }).forEach(function (e, n) { seen.unobserve(e.target); setTimeout(function () { e.target.classList.add("cold"); }, M.calm ? 0 : 500 + n * 260); });
  }, { rootMargin: "0px 0px -30% 0px" });
  pics.forEach(function (b) { seen.observe(b); });
})();
