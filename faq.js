// FAQ page: finds the answer that fits the visitor's question. It runs here and sends nothing.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, q = $("askIn"), ans = $("ans");
  var SMALL = " a an the is are am do does did i me my you your it its of to in on for and or can could will would should what which how why when where who this that with be have has not no yes really mammoth blocker please there from at if so ";
  function words(t) { return t.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(function (w) { return w.length > 1 && SMALL.indexOf(" " + w + " ") < 0; }); }
  function same(a, b) { return a === b || (a.length > 3 && b.length > 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); }   // "block" and "blocks"
  var items = Array.prototype.slice.call(document.querySelectorAll("#qs details")).map(function (d) {
    return { el: d, title: d.querySelector("summary").textContent, html: d.querySelector("p"), t: words(d.querySelector("summary").textContent), k: d.dataset.k.split(" ") };
  });
  function find(text) {
    var w = words(text), best = null, top = 0;
    items.forEach(function (it) {
      var s = 0;
      w.forEach(function (x) { if (it.k.some(function (y) { return same(x, y); })) s += 2; if (it.t.some(function (y) { return same(x, y); })) s += 1.5; });
      if (s > top) { top = s; best = it; }
    });
    return best;
  }
  function show(it) {
    ans.classList.remove("in"); void ans.offsetWidth; ans.classList.add("in");
    $("ansA").textContent = "";
    if (it) { $("ansQ").textContent = it.title; Array.prototype.forEach.call(it.html.childNodes, function (n) { $("ansA").appendChild(n.cloneNode(true)); }); return; }
    var a = document.createElement("a"); a.href = "https://github.com/Azna-Nemati/mammoth-extension/issues"; a.rel = "noopener"; a.textContent = "ask it on GitHub";
    $("ansQ").textContent = "I do not know this one yet"; $("ansA").append("Try other words, look at the questions below, or ", a, ".");
  }
  $("askForm").addEventListener("submit", function (e) { e.preventDefault(); if (q.value.trim()) show(find(q.value)); else q.focus(); });
  q.addEventListener("input", function () { if (words(q.value).length) { var it = find(q.value); if (it) show(it); } });
})();
