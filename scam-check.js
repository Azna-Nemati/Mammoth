// Scam check page: the message box and the game "Scam or safe?". Everything runs here in the browser.
(function () {
  "use strict";
  var M = window.Mammoth, $ = M.$;
  M.Letter($("catch"), { show: false });

  // from, message, is it a scam, what to remember
  var GAME = [
    ["Delivery team", "We could not deliver your package. Confirm your payment within 24 hours or it goes back.", true, "Do not use the link. Open the website of the delivery company yourself."],
    ["Mom", "Dinner is at seven. Can you bring bread and a bottle of milk?", false, "No link, no money and no hurry. Only dinner."],
    ["Your boss", "I am in a meeting and I need your help. Please buy five gift cards and send me the codes.", true, "Call your boss on the phone first. A real boss does not need gift cards in a hurry."],
    ["Bank help", "Your account has been locked. Verify your identity now at bank-help-login.example", true, "That is not the address of a bank. Type the address of your bank yourself."],
    ["Dentist", "Hello! Your visit is on Tuesday at 10:30. Call us if you need another time.", false, "It asks for nothing and it gives you time."],
    ["Wallet help", "Your wallet needs an update. Send us your 12-word recovery phrase and your coins stay safe.", true, "Those 12 words open your wallet. Never give them to anybody."],
    ["Library", "The book you asked for is here. We keep it for you until Friday.", false, "There is no pressure and nothing to pay."],
    ["Computer alert", "Virus detected! Your PC is infected. Call Windows support at 1-800-555-0199 now.", true, "A web page cannot see a virus on your computer. Close the page and do not call."]
  ];
  var now = 0, right = 0, done = false, bub = $("gBub"), dots = GAME.map(function (g, i) { var li = document.createElement("li"); li.setAttribute("aria-label", "Message " + (i + 1)); $("gDots").appendChild(li); return li; });

  function show() {
    var g = GAME[now];
    done = false; bub.className = "bub"; $("gFrom").textContent = g[0]; $("gFace").textContent = g[0].charAt(0); $("gNo").textContent = "message " + (now + 1) + " of " + GAME.length;
    $("gText").textContent = g[1]; $("gDo").hidden = false; $("gSay").hidden = true;
    dots.forEach(function (d, i) { d.classList.toggle("now", i === now); });
  }
  function answer(scam) {
    if (done) return; done = true;
    var g = GAME[now], good = scam === g[2], r = M.read(g[1]);
    if (good) right++;
    dots[now].className = good ? "yes" : "no"; dots[now].setAttribute("aria-label", "Message " + (now + 1) + (good ? ": right" : ": wrong"));
    if (g[2]) M.paint($("gText"), g[1], r.hits);
    bub.classList.add(g[2] ? "ice" : "fine");
    $("gHead").textContent = (good ? "Right. " : "Not this time. ") + (g[2] ? "It is a scam." : "It is safe.");
    $("gWhy").textContent = (g[2] && r.hits[0] ? r.hits[0].why + " " : "") + g[3];
    $("gSay").className = "game-say " + (good ? "good" : "bad");
    $("gNext").textContent = now + 1 < GAME.length ? "Next message" : "See my result";
    $("gDo").hidden = true; $("gSay").hidden = false; $("gNext").focus({ preventScroll: true });
  }
  function result() {
    now = GAME.length; bub.className = "bub fine"; $("gFace").textContent = "M"; $("gFrom").textContent = "Mammoth"; $("gNo").textContent = "your result";
    $("gText").textContent = "You got " + right + " of " + GAME.length + ".";
    $("gHead").textContent = right === GAME.length ? "Nobody can fool you today." : right >= 6 ? "Very good." : "Scams are made to fool people.";
    $("gWhy").textContent = right === GAME.length ? "Now send the game to somebody you like." : "Look for three things: hurry, money and secret codes. One of them is enough to stop.";
    $("gSay").className = "game-say good"; $("gNext").textContent = "Play again"; $("gSay").hidden = false; $("gDo").hidden = true;
  }
  $("gScam").addEventListener("click", function () { answer(true); });
  $("gSafe").addEventListener("click", function () { answer(false); });
  $("gNext").addEventListener("click", function () {
    if (now >= GAME.length) { now = 0; right = 0; dots.forEach(function (d, i) { d.className = ""; d.setAttribute("aria-label", "Message " + (i + 1)); }); show(); $("gScam").focus({ preventScroll: true }); return; }
    now++; if (now < GAME.length) { show(); $("gScam").focus({ preventScroll: true }); } else result();
  });
  show();
})();
