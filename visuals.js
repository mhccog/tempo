/* Tempo visual drills: scan, preview, memory palace, recall. Time and accuracy together. */
(function () {
  var app = document.getElementById("visualApp");
  if (!app) return;
  var S = window.TempoStore;
  var rounds = [];
  var i = 0, t0 = 0, tick = null, sessionT0 = 0;
  var results = [];
  var locked = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmt(sec) {
    var m = Math.floor(sec / 60), s = Math.floor(sec - m * 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }
  function startTick() {
    stopTick();
    t0 = performance.now();
    tick = setInterval(function () {
      var el = document.getElementById("vdTimer");
      if (el) el.textContent = fmt((performance.now() - t0) / 1000);
    }, 200);
  }

  function btn(id, label) {
    return '<button type="button" data-id="' + esc(id) + '">' + label + "</button>";
  }

  var created = {
    scanBoard: function () {
      return '<div class="board" role="group" aria-label="Example departure board">' +
        "<h3>Harborough Halt · Departures · example board</h3>" +
        btn("leeds", "13:58 Leeds · Plat 1") +
        btn("york", "14:32 York · Plat 2") +
        btn("york2", "14:48 York · Plat 3") +
        btn("hull", "15:05 Hull · Plat 1") +
        "</div>";
    },
    scanMenu: function () {
      return '<div class="menu" role="group" aria-label="Example cafe menu">' +
        "<h3>The Copper Kettle · example menu</h3>" +
        btn("soup", "Tomato soup · £4.50") +
        btn("toast", "Cheese toastie · £5.20") +
        btn("cake", "Lemon cake · £3.80") +
        btn("tea", "Pot of tea · £2.40") +
        "</div>";
    },
    scanShop: function () {
      return '<div class="shop" role="group" aria-label="Example shop board">' +
        "<h3>Corner shop · example prices</h3>" +
        '<div class="row">' + btn("milk", "Semi-skimmed milk") + "<span>£1.35</span></div>" +
        '<div class="row">' + btn("oat", "Oat drink") + "<span>£1.80</span></div>" +
        '<div class="row">' + btn("bread", "Wholemeal loaf") + "<span>£1.20</span></div>" +
        '<div class="row">' + btn("eggs", "Eggs, 6") + "<span>£1.95</span></div>" +
        "</div>";
    },
    scanNotice: function () {
      return '<div class="notice" role="group" aria-label="Example library notice">' +
        "<h3>Northgate Library · example notice</h3>" +
        btn("mon", "Monday–Friday · 9:00–18:00") +
        btn("sat", "Saturday · 9:00–16:00") +
        btn("sun", "Sunday · closed") +
        btn("fine", "Overdue fine · 20p a day") +
        "</div>";
    },
    scanPaper: function () {
      return '<div class="paper" role="group" aria-label="Example article layout">' +
        "<h3>Harbour clean-up, Saturday</h3>" +
        '<p class="fine">Example article. Not a real news story.</p>' +
        btn("lead", "Volunteers meet at the quay at 10.") +
        btn("stat", "Last year they filled 42 bags.") +
        btn("quote", "“Bring gloves,” said the organiser.") +
        btn("end", "Tea will be served at noon.") +
        "</div>";
    },
    scanMissing: function () {
      return '<div class="notice" role="group" aria-label="Example post office notice">' +
        "<h3>West Street Post Office · example notice</h3>" +
        btn("open", "Open Monday–Friday 9–5") +
        btn("sat", "Saturday 9–12") +
        btn("stamp", "Stamps at the counter") +
        "</div>";
    },
    previewPage: function () {
      return '<div class="paper" role="group" aria-label="Example page layout">' +
        "<h3>How bread is made · example page</h3>" +
        btn("intro", "Introduction") +
        btn("ings", "Ingredients") +
        btn("method", "Method") +
        btn("store", "How to store it") +
        "</div>";
    },
    previewPeek: function () {
      return '<div class="paper peek" id="peekPage">' +
        "<h3>The night bus · example page</h3>" +
        "<p>The last bus leaves the square at 23:40. After that, the only way home is a taxi or a long walk.</p>" +
        "<p>Drivers say Friday is the busiest night. Students fill the top deck.</p>" +
        "</div>";
    },
    previewAsk: function () {
      return '<div class="paper" role="group" aria-label="Example handbook">' +
        "<h3>Bike hire handbook · example</h3>" +
        btn("price", "Prices") +
        btn("hours", "Opening hours") +
        btn("rules", "Helmet rules") +
        btn("return", "How to return a bike") +
        "</div>";
    },
    palace: function (hide) {
      var items = hide ? "" :
        '<text x="78" y="78" font-size="13" fill="#047857">red apple</text>' +
        '<text x="210" y="78" font-size="13" fill="#047857">blue mug</text>' +
        '<text x="78" y="168" font-size="13" fill="#047857">brass key</text>' +
        '<text x="210" y="168" font-size="13" fill="#047857">green scarf</text>';
      return '<div class="scene"><svg viewBox="0 0 320 220" role="img" aria-label="Example kitchen route">' +
        '<rect x="8" y="8" width="304" height="204" rx="16" fill="#fff" stroke="#d7e6de"/>' +
        '<rect class="spot" data-id="door" x="24" y="36" width="110" height="64" rx="12" fill="#e8f8f1" stroke="#059669"/>' +
        '<text x="40" y="62" font-size="12" fill="#1d1d1f">Door</text>' +
        '<rect class="spot" data-id="shelf" x="186" y="36" width="110" height="64" rx="12" fill="#e8f8f1" stroke="#059669"/>' +
        '<text x="202" y="62" font-size="12" fill="#1d1d1f">Shelf</text>' +
        '<rect class="spot" data-id="sink" x="24" y="126" width="110" height="64" rx="12" fill="#e8f8f1" stroke="#059669"/>' +
        '<text x="40" y="152" font-size="12" fill="#1d1d1f">Sink</text>' +
        '<rect class="spot" data-id="hook" x="186" y="126" width="110" height="64" rx="12" fill="#e8f8f1" stroke="#059669"/>' +
        '<text x="202" y="152" font-size="12" fill="#1d1d1f">Hook</text>' +
        items + "</svg></div>";
    },
    timeline: function () {
      return '<div class="timeline" id="tl">' +
        '<div class="order-slot" data-slot="1">1. Tap an event</div>' +
        '<div class="order-slot" data-slot="2">2. Tap an event</div>' +
        '<div class="order-slot" data-slot="3">3. Tap an event</div>' +
        '<div class="choice-row">' +
        btn("boil", "Kettle boils") +
        btn("bag", "Tea bag in the mug") +
        btn("pour", "Pour the water") +
        "</div></div>";
    },
    process: function () {
      return '<div class="paper"><h3>Make a cheese toastie · example steps</h3>' +
        "<p>1. Butter the bread.</p><p>2. Add the cheese.</p>" +
        '<p><strong>3. ?</strong></p><p>4. Eat while warm.</p>' +
        '<div class="choice-row">' +
        btn("toast", "Toast until golden") +
        btn("freeze", "Put it in the freezer") +
        btn("wash", "Wash the plate first") +
        "</div></div>";
    },
    recallFact: function () {
      return '<div class="paper" role="group">' +
        "<h3>Village fete · example notes</h3>" +
        btn("cake", "Cake stall by the oak") +
        btn("raffle", "Raffle closes at 3") +
        btn("band", "Band starts at 2") +
        btn("rain", "If it rains, use the hall") +
        "</div>";
    }
  };

  function photo(src, alt, hit, credit, zoom) {
    var box = hit
      ? '<button type="button" class="photo-hit" data-id="hit" data-x="' + hit.x + '" data-y="' + hit.y + '" data-w="' + hit.w + '" data-h="' + hit.h + '" aria-label="Answer area"></button>'
      : "";
    return '<div class="photo-wrap"' + (zoom ? ' data-zoom="' + zoom + '"' : "") + '><div class="photo-stage"><img src="' + src + '" alt="' + esc(alt) + '">' + box + "</div></div>" +
    (zoom ? '<p class="fine photo-pan">Swipe the photo to see the rest.</p>' : "") +
    '<p class="credit">' + credit + "</p>";
  }

  function placePhotoHit(stage) {
    var wrap = stage.querySelector(".photo-wrap");
    var img = stage.querySelector(".photo-wrap img");
    var btn = stage.querySelector(".photo-hit");
    if (!img) return;
    function place() {
      if (wrap && wrap.dataset.zoom && window.matchMedia("(max-width: 640px)").matches) {
        img.style.width = wrap.dataset.zoom + "%";
      } else {
        img.style.width = "";
      }
      if (!btn) return;
      var W = img.clientWidth;
      var H = img.clientHeight;
      if (!W || !H) return;
      var x = +btn.dataset.x;
      var y = +btn.dataset.y;
      var w = +btn.dataset.w;
      var h = +btn.dataset.h;
      var width = w / 100 * W;
      var height = h / 100 * H;
      var left = x / 100 * W;
      var top = y / 100 * H;
      btn.style.left = left + "px";
      btn.style.top = top + "px";
      btn.style.width = width + "px";
      btn.style.height = height + "px";
      if (wrap) {
        var maxX = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
        var maxY = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
        if (left < wrap.scrollLeft) wrap.scrollLeft = Math.max(0, left - 8);
        else if (left + width > wrap.scrollLeft + wrap.clientWidth) wrap.scrollLeft = Math.min(maxX, left + width - wrap.clientWidth + 8);
        if (top < wrap.scrollTop) wrap.scrollTop = Math.max(0, top - 8);
        else if (top + height > wrap.scrollTop + wrap.clientHeight) wrap.scrollTop = Math.min(maxY, top + height - wrap.clientHeight + 8);
      }
    }
    if (img.complete) place();
    else img.addEventListener("load", place);
  }

  rounds = [
    { type: "Scanning", kind: "created", prompt: "Tap the 14:32 to York.", answer: "york", html: created.scanBoard, why: "14:32 York is on platform 2." },
    { type: "Scanning", kind: "created", prompt: "Tap the tomato soup.", answer: "soup", html: created.scanMenu, why: "Tomato soup is £4.50." },
    { type: "Scanning", kind: "created", prompt: "Tap the oat drink.", answer: "oat", html: created.scanShop, why: "Oat drink is £1.80." },
    { type: "Scanning", kind: "created", prompt: "Tap Saturday closing.", answer: "sat", html: created.scanNotice, why: "Saturday closes at 16:00." },
    { type: "Scanning", kind: "created", prompt: "Tap last year's bag count.", answer: "stat", html: created.scanPaper, why: "Last year they filled 42 bags." },
    { type: "Scanning", kind: "created", prompt: "Tap Sunday opening hours. If they are not here, tap Not here.", answer: "none", html: created.scanMissing, why: "The notice has no Sunday hours." },
    { type: "Preview", kind: "created", prompt: "You need the steps. Tap the heading worth reading.", answer: "method", html: created.previewPage, why: "Method holds the steps." },
    { type: "Preview", kind: "created", prompt: "Look for 4 seconds. Then pick the gist.", answer: "late", peek: 4000, html: created.previewPeek, gist: true, why: "The last bus is 23:40." },
    { type: "Preview", kind: "created", prompt: "You need the return rules. Tap the heading.", answer: "return", html: created.previewAsk, why: "How to return a bike is the useful heading." },
    { type: "Memory palace", kind: "created", prompt: "Study the route. Then tap Hide.", answer: "study", html: function () { return created.palace(false); }, study: true, why: "Apple at the door, mug on the shelf, key by the sink, scarf on the hook." },
    { type: "Memory palace", kind: "created", prompt: "Where was the brass key?", answer: "sink", html: function () { return created.palace(true); }, why: "The brass key was by the sink." },
    { type: "Recall", kind: "created", prompt: "Read this. Then hide it and rebuild the order.", answer: "order", passage: "To make tea: put the bag in the mug, boil the kettle, then pour the water.", html: created.timeline, order: true, why: "Bag, then boil, then pour." },
    { type: "Recall", kind: "created", prompt: "Read this. Then fill the missing step.", answer: "toast", passage: "Make a cheese toastie: butter the bread, add the cheese, toast until golden, eat while warm.", html: created.process, why: "The missing step is toast until golden." },
    { type: "Recall", kind: "created", prompt: "Read this. Then tap when the raffle closes.", answer: "raffle", passage: "At the village fete the cake stall is by the oak. The band starts at 2. The raffle closes at 3. If it rains, use the hall.", html: created.recallFact, why: "The raffle closes at 3." },
    { type: "Scanning", kind: "photo", prompt: "Tap Thursday's closing time.", answer: "hit", html: function () {
      return photo("assets/photos/alsager-library.jpg", "Alsager Library opening times", { x: 69, y: 63, w: 23, h: 8 },
        '<a href="https://commons.wikimedia.org/wiki/File:Alsager_-_library_opening_times_-_Apr_2025.jpg">Alsager Library opening times</a> · Dominic Nelson · CC BY-SA 4.0 · cropped');
    }, why: "Thursday closes at 1:00 pm." },
    { type: "Scanning", kind: "photo", prompt: "Tap the Scoglio price.", answer: "hit", html: function () {
      return photo("assets/photos/crocodile-menu.jpg", "Crocodile Cafe specials menu", { x: 38, y: 76, w: 26, h: 14 },
        '<a href="https://commons.wikimedia.org/wiki/File:Menu_of_Crocodile_Cafe,_Saltdean_(5)_2024-08-20.jpg">Crocodile Cafe menu</a> · Andy Li · CC0 · cropped');
    }, why: "Scoglio is 21,00 / 26,00." },
    { type: "Scanning", kind: "photo", prompt: "Tap the first weekday departure from Ventnor Boots.", answer: "hit", html: function () {
      return photo("assets/photos/ventnor-bus.jpg", "Ventnor route 31 timetable", { x: 49, y: 62, w: 8, h: 11 },
        '<a href="https://commons.wikimedia.org/wiki/File:Ventnor_Boots_bus_stop_route_31_timetable_in_December_2011.JPG">Ventnor Boots route 31 timetable</a> · Editor5807 · CC BY-SA 3.0 · cropped', 140);
    }, why: "The first weekday departure from Ventnor Boots is 0945." },
    { type: "Scanning", kind: "photo", prompt: "Tap Saturday library hours.", answer: "hit", html: function () {
      return photo("assets/photos/penzance-library.jpg", "Penzance library sign", { x: 40, y: 54, w: 44, h: 11 },
        '<a href="https://commons.wikimedia.org/wiki/File:Penzance_library_sign_(33226076648).jpg">Penzance library sign</a> · Libraries Team / Sheila Bennet, DCMS · CC BY 2.0 · cropped');
    }, why: "Saturday 10.00am – 1.00pm." },
    { type: "Scanning", kind: "photo", prompt: "Tap the weekday closing time.", answer: "hit", html: function () {
      return photo("assets/photos/garden-cafe.jpg", "Garden Cafe opening hours", { x: 22, y: 64, w: 50, h: 8 },
        '<a href="https://commons.wikimedia.org/wiki/File:Menu_of_The_Garden_Caf%C3%A9_2023-05-21.jpg">The Garden Café board</a> · Andy Li · CC0 · cropped');
    }, why: "Monday to Friday close at 4.30. Saturday and Sunday hours are not written." },
    { type: "Scanning", kind: "photo", prompt: "Tap the Piccadilly line. If it is not here, tap Not here.", answer: "none", html: function () {
      return photo("assets/photos/mile-end.jpg", "Mile End Underground signs", null,
        '<a href="https://commons.wikimedia.org/wiki/File:Mile_End_Underground_signs.jpg">Mile End Underground signs</a> · Colin McLaughlin · CC0 · cropped');
    }, why: "The photo shows Mile End and Underground, not the Piccadilly line." }
  ];

  function intro() {
    stopTick();
    var last = S.loadVisuals();
    app.innerHTML = '<p class="vd-kicker">20 rounds</p><h2 class="t-title">Visual drills</h2>' +
      "<p>Scan, preview, place, recall. Some answers are not on the picture.</p>" +
      "<p class=\"fine\">These scores stay off the wpm history. Created boards are example layouts.</p>" +
      (last.length ? '<p class="fine">Last session: ' + last[last.length - 1].correct + "/" + last[last.length - 1].total +
        " · " + last[last.length - 1].seconds + " s</p>" : "") +
      '<button type="button" class="btn primary big" id="vdStart">Start</button>';
    document.getElementById("vdStart").addEventListener("click", function () {
      i = 0; results = []; sessionT0 = performance.now(); showRound();
    });
  }

  function gistChoices() {
    return '<div class="choice-row">' +
      btn("late", "The last bus is 23:40") +
      btn("taxi", "Taxis are free after 10") +
      btn("sun", "The bus runs all night on Sunday") +
      "</div>";
  }

  function showRound() {
    locked = false;
    var r = rounds[i];
    var body = r.html();
    var extra = "";
    if (r.passage) extra = '<div class="passage" id="vdPassage"><p>' + esc(r.passage) + "</p></div>";
    app.innerHTML = '<div class="vd-top"><p class="vd-kicker">' + esc(r.type) + " · " + (i + 1) + " / " + rounds.length +
      '</p><span class="fine" id="vdTimer">0:00</span></div>' +
      '<p class="vd-prompt">' + esc(r.prompt) + "</p>" + extra +
      '<div class="vd-stage" id="vdStage">' + (r.passage || r.peek ? "" : body) + "</div>" +
      (r.gist ? "" : '<div class="btnrow"><button type="button" class="btn" id="vdNone">Not here</button></div>') +
      '<div id="vdFb"></div>';
    startTick();
    if (r.passage) {
      document.getElementById("vdStage").innerHTML = "";
      setTimeout(function () {
        var p = document.getElementById("vdPassage");
        if (p) p.hidden = true;
        document.getElementById("vdStage").innerHTML = body;
        bindRound(r);
      }, 7000);
    } else if (r.peek) {
      document.getElementById("vdStage").innerHTML = body;
      setTimeout(function () {
        document.getElementById("vdStage").innerHTML = gistChoices();
        bindRound(r);
      }, r.peek);
    } else {
      bindRound(r);
      placePhotoHit(document.getElementById("vdStage"));
    }
  }

  function bindRound(r) {
    var stage = document.getElementById("vdStage");
    if (r.study) {
      var hide = document.createElement("button");
      hide.type = "button"; hide.className = "btn primary big"; hide.textContent = "Hide";
      hide.addEventListener("click", function () { finish(true, r); });
      stage.appendChild(hide);
      return;
    }
    if (r.order) {
      var need = ["bag", "boil", "pour"], got = [];
      stage.querySelectorAll("button[data-id]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (locked || got.indexOf(b.dataset.id) >= 0) return;
          got.push(b.dataset.id);
          var slot = stage.querySelector('[data-slot="' + got.length + '"]');
          if (slot) slot.textContent = got.length + ". " + b.textContent;
          b.disabled = true;
          if (got.length === 3) finish(got.join() === need.join(), r);
        });
      });
      return;
    }
    stage.querySelectorAll("[data-id]").forEach(function (el) {
      el.addEventListener("click", function () {
        if (locked) return;
        finish(el.getAttribute("data-id") === r.answer, r, el);
      });
    });
    var none = document.getElementById("vdNone");
    if (none) none.addEventListener("click", function () {
      if (locked) return;
      finish(r.answer === "none", r, none);
    });
    stage.querySelectorAll(".spot").forEach(function (el) {
      el.addEventListener("click", function () {
        if (locked) return;
        finish(el.getAttribute("data-id") === r.answer, r, el);
      });
    });
  }

  function finish(ok, r, el) {
    locked = true;
    stopTick();
    var sec = (performance.now() - t0) / 1000;
    results.push({ ok: ok, seconds: sec, type: r.type, kind: r.kind });
    if (el && el.classList) el.classList.add(ok ? "hit" : "miss");
    var fb = document.getElementById("vdFb");
    fb.innerHTML = '<div class="fb ' + (ok ? "ok" : "bad") + '">' + (ok ? "Yes." : "Not that.") + " " + esc(r.why) +
      '</div><button type="button" class="btn primary big" id="vdNext">' + (i + 1 < rounds.length ? "Next" : "See score") + "</button>";
    var next = document.getElementById("vdNext");
    next.addEventListener("click", function () {
      i++;
      if (i < rounds.length) showRound();
      else score();
    });
    next.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function score() {
    stopTick();
    var correct = results.filter(function (x) { return x.ok; }).length;
    var seconds = (performance.now() - sessionT0) / 1000;
    var acc = Math.round(correct / results.length * 100);
    app.innerHTML = '<p class="vd-kicker">Session</p><h2 class="t-title">Time and accuracy</h2>' +
      '<div class="result-grid"><div><b>' + fmt(seconds) + '</b><span>time</span></div><div><b>' + acc +
      '%</b><span>accuracy (' + correct + "/" + results.length + ')</span></div><div><b>' + correct +
      '</b><span>rounds right</span></div></div>' +
      '<p class="fine">These scores are not a reading-speed test. They stay off the wpm history.</p>' +
      '<blockquote class="say"><p class="say-title"><strong>Say it better</strong></p>' +
      "<p><strong>Quick version:</strong> i did the picture drills</p>" +
      "<p><strong>Clearer version:</strong> I got " + correct + " of " + results.length + " visual rounds in " +
      Math.round(seconds) + " seconds, so " + acc + "% accuracy.</p>" +
      "<p><strong>Why:</strong> Name the specific thing. Time and accuracy together.</p></blockquote>" +
      '<div class="btnrow"><button type="button" class="btn primary" id="vdSave">Save session</button>' +
      '<button type="button" class="btn" id="vdAgain">Try again</button></div><p class="fine" id="vdMsg"></p>';
    document.getElementById("vdSave").addEventListener("click", function () {
      var ok = S.addVisual({
        id: String(Date.now()), date: new Date().toISOString(), type: "visual",
        drill: "Visual drills", seconds: S.round(seconds, 1), correct: correct, total: results.length, acc: acc
      });
      this.disabled = true; this.textContent = ok ? "Saved" : "Couldn't save";
      document.getElementById("vdMsg").textContent = ok ? "Saved on this device. Not added to wpm history." : "This browser blocked saving.";
    });
    document.getElementById("vdAgain").addEventListener("click", intro);
  }

  intro();
})();
