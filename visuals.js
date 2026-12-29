/* Tempo visual drills: scan, preview, memory palace, recall. Time and accuracy together. */
(function () {
  var app = document.getElementById("visualApp");
  if (!app) return;
  var S = window.TempoStore;
  var rounds = [];
  var i = 0, t0 = 0, tick = null, sessionT0 = 0;
  var results = [];
  var locked = false;
  var BLOCK = 5;
  var variant = 0;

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
  function shuffle(list) {
    var a = list.slice();
    for (var n = a.length - 1; n > 0; n--) {
      var j = Math.floor(Math.random() * (n + 1));
      var t = a[n]; a[n] = a[j]; a[j] = t;
    }
    return a;
  }
  function btn(id, label) {
    return '<button type="button" data-id="' + esc(id) + '">' + label + "</button>";
  }
  function choices(list) {
    return '<div class="choice-row">' + shuffle(list).map(function (c) {
      return btn(c.id, c.label);
    }).join("") + "</div>";
  }

  function rows(list, cls) {
    return shuffle(list).map(function (r) {
      return '<button type="button" class="' + (cls || "") + '" data-id="' + esc(r.id) + '">' + r.label + "</button>";
    }).join("");
  }

  var created = {
    timetable: function () {
      var a = variant % 2 === 0;
      var list = a ? [
        { id: "d1", label: "07:42 · Leeds · arr 09:01 · Plat 2" },
        { id: "d2", label: "08:05 · York · arr 08:48 · cancelled" },
        { id: "hit", label: "08:18 · Sheffield · arr 08:54 · Plat 4" },
        { id: "d3", label: "08:22 · Sheffield · dep 08:22 · Plat 1" },
        { id: "d4", label: "08:31 · Hull · arr 09:06 · Plat 3" },
        { id: "d5", label: "08:40 · York · arr 09:12 · Plat 2" },
        { id: "d6", label: "08:47 · Leeds · arr 08:59 · cancelled" },
        { id: "d7", label: "08:52 · Lincoln · arr 09:40 · Plat 5" },
        { id: "d8", label: "08:58 · Manchester · arr 09:21 · Plat 1" },
        { id: "d9", label: "09:04 · York · arr 09:48 · Plat 3" },
        { id: "d10", label: "09:11 · Hull · arr 09:55 · Plat 2" },
        { id: "d11", label: "09:16 · Leeds · arr 10:02 · Plat 4" }
      ] : [
        { id: "d1", label: "07:36 · Bristol · arr 09:05 · Plat 1" },
        { id: "d2", label: "07:58 · Cardiff · arr 08:39 · cancelled" },
        { id: "hit", label: "08:11 · Exeter · arr 08:47 · Plat 3" },
        { id: "d3", label: "08:15 · Exeter · dep 08:15 · Plat 2" },
        { id: "d4", label: "08:24 · Plymouth · arr 09:08 · Plat 4" },
        { id: "d5", label: "08:33 · Cardiff · arr 08:58 · cancelled" },
        { id: "d6", label: "08:41 · Bristol · arr 09:16 · Plat 1" },
        { id: "d7", label: "08:49 · Taunton · arr 09:02 · Plat 5" },
        { id: "d8", label: "08:55 · Swansea · arr 09:33 · Plat 2" },
        { id: "d9", label: "09:02 · Exeter · arr 09:41 · Plat 3" },
        { id: "d10", label: "09:10 · Bristol · arr 09:50 · Plat 4" },
        { id: "d11", label: "09:18 · Plymouth · arr 10:12 · Plat 1" }
      ];
      return '<div class="board dense" role="group" aria-label="Example arrivals board">' +
        "<h3>" + (a ? "Northgate" : "Harbour Exchange") + " · Arrivals · example board</h3>" +
        '<p class="board-head">Time · service · arrival · platform</p>' +
        rows(list) + "</div>";
    },
    invoice: function () {
      var a = variant % 2 === 0;
      var list = a ? [
        { id: "i1", label: "Oak worktop, 2.4 m · £186.00" },
        { id: "i2", label: "Fitting, half day · £140.00" },
        { id: "i3", label: "Splashback tiles · £64.50" },
        { id: "hit", label: "Balance due · £248.50" },
        { id: "i4", label: "Deposit received · £150.00" },
        { id: "i5", label: "Subtotal · £398.50" },
        { id: "i6", label: "VAT included · £66.42" },
        { id: "i7", label: "Delivery · £8.00" },
        { id: "i8", label: "Old quote total · £412.00" },
        { id: "i9", label: "Account · H. Cole Joinery" },
        { id: "i10", label: "Invoice 1842 · 12 March" }
      ] : [
        { id: "i1", label: "Copper pipe, 18 m · £92.40" },
        { id: "i2", label: "Call-out · £75.00" },
        { id: "i3", label: "Valves, 4 · £38.00" },
        { id: "hit", label: "Balance due · £96.40" },
        { id: "i4", label: "Deposit received · £120.00" },
        { id: "i5", label: "Subtotal · £216.40" },
        { id: "i6", label: "VAT included · £36.07" },
        { id: "i7", label: "Parking · £11.00" },
        { id: "i8", label: "Estimate · £240.00" },
        { id: "i9", label: "Account · Marsh Plumbing" },
        { id: "i10", label: "Invoice 2207 · 4 April" }
      ];
      return '<div class="shop dense" role="group" aria-label="Example invoice">' +
        "<h3>Example invoice</h3>" + rows(list) + "</div>";
    },
    contract: function () {
      var list = [
        { id: "c1", label: "1. The fee is £1,800, payable in two parts." },
        { id: "c2", label: "2. Work starts on the Monday after the deposit clears." },
        { id: "hit", label: "3. Either side may end this agreement by writing, with one month's warning." },
        { id: "c3", label: "4. Extra work needs a written price before it starts." },
        { id: "c4", label: "5. The client supplies access and parking." },
        { id: "c5", label: "6. Delay caused by weather moves the finish date." },
        { id: "c6", label: "7. Materials stay the trader's until the balance is paid." },
        { id: "c7", label: "8. A snagging visit is included within 14 days." },
        { id: "c8", label: "9. Disputes go first to a local mediator." },
        { id: "c9", label: "10. This summary is an example, not a real contract." },
        { id: "c10", label: "11. The trader holds public liability cover." },
        { id: "c11", label: "12. Photos of finished work may be shown, without the address." }
      ];
      return '<div class="paper dense" role="group" aria-label="Example contract summary">' +
        "<h3>Workshop refit · example summary</h3>" + rows(list) + "</div>";
    },
    wholesale: function () {
      var a = variant % 2 === 0;
      var list = a ? [
        { id: "w1", label: "Cox apples · 12 kg crate · £22.80" },
        { id: "hit", label: "Bramley apples · 10 kg crate · £11.00" },
        { id: "w2", label: "Bramley apples · loose · £1.40 a kg" },
        { id: "w3", label: "Conference pears · 8 kg crate · £14.40" },
        { id: "w4", label: "Conference pears · loose · £1.60 a kg" },
        { id: "w5", label: "Cox apples · loose · £1.70 a kg" },
        { id: "w6", label: "Plums · 6 kg crate · £13.80" },
        { id: "w7", label: "Plums · loose · £2.10 a kg" },
        { id: "w8", label: "Cherries · 4 kg crate · £19.20" },
        { id: "w9", label: "Cherries · loose · £4.50 a kg" },
        { id: "w10", label: "Market fee · £12.00 a pitch" },
        { id: "w11", label: "Crate deposit · £2.00, refunded" }
      ] : [
        { id: "w1", label: "Maris Piper · 25 kg sack · £18.00" },
        { id: "hit", label: "Charlotte potatoes · 10 kg sack · £6.50" },
        { id: "w2", label: "Charlotte potatoes · loose · £0.90 a kg" },
        { id: "w3", label: "Maris Piper · loose · £0.70 a kg" },
        { id: "w4", label: "Carrots · 12 kg sack · £10.80" },
        { id: "w5", label: "Carrots · loose · £0.80 a kg" },
        { id: "w6", label: "Onions · 20 kg sack · £14.00" },
        { id: "w7", label: "Onions · loose · £0.65 a kg" },
        { id: "w8", label: "Leeks · 8 kg box · £13.60" },
        { id: "w9", label: "Leeks · loose · £1.50 a kg" },
        { id: "w10", label: "Early potatoes · 5 kg · £6.00" },
        { id: "w11", label: "Sack deposit · £1.50, refunded" }
      ];
      return '<div class="menu dense" role="group" aria-label="Example wholesale list">' +
        "<h3>" + (a ? "Tuesday fruit pitch" : "Tuesday vegetable pitch") + " · example prices</h3>" +
        rows(list) + "</div>";
    },
    missing: function () {
      var list = [
        { id: "m1", label: "Monday · glass and cans · from 7:00" },
        { id: "m2", label: "Tuesday · food waste · from 7:00" },
        { id: "m3", label: "Wednesday · paper and card · from 7:00" },
        { id: "m4", label: "Thursday · general waste · from 7:00" },
        { id: "m5", label: "Friday · market pitch holders only · from 6:30" },
        { id: "m6", label: "Saturday · bring-bank · 8:00 to 13:00" },
        { id: "m7", label: "Bank holidays · collections move one day later" },
        { id: "m8", label: "Missed collections · report by 14:00 the same day" },
        { id: "m9", label: "Trade waste · book the Friday slot" },
        { id: "m10", label: "Bulky items · charged, book online" },
        { id: "m11", label: "Yard closes · 16:00" }
      ];
      return '<div class="notice dense" role="group" aria-label="Example collection notice">' +
        "<h3>Covered market yard · example notice</h3>" + rows(list) + "</div>";
    },
    agenda: function () {
      var list = [
        { id: "a1", label: "1. Apologies · chair" },
        { id: "a2", label: "2. Minutes of 3 February · agreed" },
        { id: "a3", label: "3. Stall fees · held at last year's rate" },
        { id: "hit", label: "4. Sunday trial · moved to the June meeting" },
        { id: "a4", label: "5. Roof leak over aisle C · contractor booked" },
        { id: "a5", label: "6. New trader applications · four received" },
        { id: "a6", label: "7. Waste contract · renewal in September" },
        { id: "a7", label: "8. Christmas hours · draft circulated" },
        { id: "a8", label: "9. Any other business · none raised" },
        { id: "a9", label: "10. Next meeting · 7 April, 18:30" },
        { id: "a10", label: "Sunday trial · first raised in January" },
        { id: "a11", label: "Fees · last changed two years ago" }
      ];
      return '<div class="paper dense" role="group" aria-label="Example meeting agenda">' +
        "<h3>Market traders · example agenda</h3>" + rows(list) + "</div>";
    },
    previewPage: function () {
      var list = [
        { id: "p1", label: "<strong>Why the pitch moved</strong><span>The old aisle floods when the gutter blocks. Traders asked for a drier row before the spring fairs.</span>" },
        { id: "hit", label: "<strong>What changed in the rent</strong><span>The weekly pitch charge stayed at £42. The only new cost is a £6 power socket, and only if a stall uses one.</span>" },
        { id: "p2", label: "<strong>Who can apply</strong><span>Food, craft and repair stalls can apply. A waiting list opens on the first Monday of each month.</span>" },
        { id: "p3", label: "<strong>Setting up</strong><span>Vans may enter from 6:15. The aisle must be clear for shoppers by 8:30.</span>" }
      ];
      return '<div class="paper dense preview-page" role="group" aria-label="Example market note">' +
        "<h3>Covered market note · example page</h3>" +
        '<p class="fine">Example page. Not a real council note.</p>' +
        rows(list) + "</div>";
    },
    previewPeek: function () {
      return '<div class="paper peek dense" id="peekPage">' +
        "<h3>Late opening on the high street · example page</h3>" +
        "<p>Shops on the high street will stay open until 8 pm on Thursdays from May to August. The trial covers independent shops only. The supermarket on the ring road is not part of it.</p>" +
        "<p>The traders' group asked for the later hour because office workers miss the 5:30 shut. A count in March found the street almost empty after 6.</p>" +
        "<p>Parking stays free after 6 pm. The last bus to the station still leaves at 7:40, so a shopper who stays until 8 will miss it.</p>" +
        "<p>The council will review the trial in September. If takings do not rise, Thursday hours go back to 5:30.</p>" +
        "</div>";
    },
    previewAsk: function () {
      var list = [
        { id: "q1", label: "<strong>Before you book</strong><span>Check the diary. A slot is held for 20 minutes once you start the form.</span>" },
        { id: "q2", label: "<strong>On the day</strong><span>Bring the booking note. Late arrivals over 15 minutes lose the slot.</span>" },
        { id: "hit", label: "<strong>If plans change</strong><span>You can move a booking once, up to 48 hours before. Inside 48 hours the deposit stays with the workshop.</span>" },
        { id: "q3", label: "<strong>What it costs</strong><span>A bench session is £35. Materials are extra and priced on the day.</span>" }
      ];
      return '<div class="paper dense preview-page" role="group" aria-label="Example workshop note">' +
        "<h3>Repair workshop · example page</h3>" + rows(list) + "</div>";
    },
    previewSkim: function () {
      return '<div class="paper peek dense" id="peekPage">' +
        "<h3>A quieter fish quay · example page</h3>" +
        "<p>Landings at the quay fell this winter, but the price per box rose. Buyers from two inland markets took most of the morning catch.</p>" +
        "<p>Local cafes say they now buy later in the day, when the better boxes have gone. One cafe cut its fish pie to three days a week.</p>" +
        "<p>The harbour master says the quay itself is sound. The worry is the ice plant, which is booked for repair in April.</p>" +
        "<p>No date has been set for a public meeting. Traders want one before the ice plant closes.</p>" +
        "</div>";
    },
    palace: function (mode, placed) {
      var spots = [
        { id: "door", x: 28, y: 168 },
        { id: "counter", x: 118, y: 150 },
        { id: "window", x: 214, y: 78 },
        { id: "shelf", x: 292, y: 118 },
        { id: "crate", x: 236, y: 214 }
      ];
      var icons = {
        ledger: '<rect x="-14" y="-11" width="28" height="22" rx="3" fill="#fff" stroke="#1d1d1f" stroke-width="2"/><path d="M-8 -4h16M-8 1h14M-8 6h10" stroke="#1d1d1f" stroke-width="1.5"/>',
        key: '<circle cx="-8" cy="0" r="7" fill="#fff7e6" stroke="#1d1d1f" stroke-width="2"/><path d="M-1 0h18v4h-4v4h-4v-4" fill="#fff7e6" stroke="#1d1d1f" stroke-width="2"/>',
        seal: '<circle cx="0" cy="0" r="11" fill="#b42318" stroke="#1d1d1f" stroke-width="1.5"/><circle cx="0" cy="0" r="5" fill="#fff"/>',
        jar: '<rect x="-10" y="-10" width="20" height="22" rx="4" fill="#fff" stroke="#1d4ed8" stroke-width="2"/><rect x="-7" y="-15" width="14" height="6" rx="1" fill="#1d4ed8"/>'
      };
      var marks = "";
      if (mode === "study" && placed) {
        Object.keys(placed).forEach(function (item) {
          var spot = spots.filter(function (s) { return s.id === placed[item]; })[0];
          if (spot) marks += '<g transform="translate(' + spot.x + " " + (spot.y - 8) + ')">' + icons[item] + "</g>";
        });
      }
      var hits = spots.map(function (s) {
        return '<rect class="spot" data-id="' + s.id + '" x="' + (s.x - 28) + '" y="' + (s.y - 26) + '" width="56" height="52" rx="10" fill="transparent"/>';
      }).join("");
      return '<div class="scene"><svg viewBox="0 0 360 250" role="img" aria-label="Example workshop office">' +
        '<rect x="8" y="8" width="344" height="234" rx="16" fill="#f7f4ee" stroke="#d7e6de"/>' +
        '<rect x="8" y="188" width="344" height="54" fill="#e7d3b0"/>' +
        '<rect x="18" y="118" width="52" height="78" rx="4" fill="#c4a574" stroke="#7c5a32"/>' +
        '<circle cx="60" cy="158" r="3" fill="#7c5a32"/>' +
        '<rect x="86" y="118" width="92" height="16" rx="3" fill="#8b5e34"/>' +
        '<rect x="94" y="134" width="10" height="36" fill="#8b5e34"/>' +
        '<rect x="160" y="134" width="10" height="36" fill="#8b5e34"/>' +
        '<rect x="196" y="36" width="78" height="58" rx="4" fill="#dbeafe" stroke="#64748b"/>' +
        '<path d="M235 36v58M196 65h78" stroke="#64748b"/>' +
        '<rect x="286" y="78" width="52" height="8" fill="#8b5e34"/>' +
        '<rect x="286" y="108" width="52" height="8" fill="#8b5e34"/>' +
        '<rect x="292" y="86" width="14" height="20" fill="#f4efe4" stroke="#1d1d1f"/>' +
        '<rect x="312" y="90" width="16" height="16" fill="#e8f8f1" stroke="#059669"/>' +
        '<rect x="214" y="196" width="44" height="28" rx="3" fill="#c4a574" stroke="#7c5a32"/>' +
        '<text x="44" y="112" text-anchor="middle" font-size="11" fill="#515154">Door</text>' +
        '<text x="132" y="112" text-anchor="middle" font-size="11" fill="#515154">Counter</text>' +
        '<text x="235" y="30" text-anchor="middle" font-size="11" fill="#515154">Window</text>' +
        '<text x="312" y="72" text-anchor="middle" font-size="11" fill="#515154">Shelf</text>' +
        '<text x="236" y="192" text-anchor="middle" font-size="11" fill="#515154">Crate</text>' +
        marks + hits + "</svg></div>";
    },
    deal: function () {
      var a = variant % 2 === 0;
      var steps = a ? [
        { id: "s1", label: "Heads of terms agreed" },
        { id: "hit", label: "Lender asks for a new valuation" },
        { id: "s2", label: "Survey comes back" },
        { id: "s3", label: "Contracts exchanged" },
        { id: "s4", label: "Completion" }
      ] : [
        { id: "s1", label: "Offer accepted" },
        { id: "hit", label: "Buyer asks for a roof report" },
        { id: "s2", label: "Searches come back" },
        { id: "s3", label: "Contracts exchanged" },
        { id: "s4", label: "Keys handed over" }
      ];
      return '<div class="timeline"><p class="fine">Example deal. Put the missing step back on the line.</p>' +
        '<div class="flow">' + (a
          ? "<span>3 Mar · terms</span><span>18 Mar · survey</span><span class=\"gap\">?</span><span>2 Apr · exchange</span><span>29 Apr · completion</span>"
          : "<span>6 May · offer</span><span>20 May · searches</span><span class=\"gap\">?</span><span>11 Jun · exchange</span><span>3 Jul · keys</span>") +
        "</div>" + choices(steps) + "</div>";
    },
    process: function () {
      var steps = [
        { id: "hit", label: "Stall checks the stock" },
        { id: "p1", label: "Buyer places the order" },
        { id: "p2", label: "Buyer pays the deposit" },
        { id: "p3", label: "Goods are released" },
        { id: "p4", label: "Invoice is filed" }
      ];
      return '<div class="timeline"><p class="fine">Example trade flow. Fill the gap.</p>' +
        '<div class="flow"><span>Order in</span><span class="gap">?</span><span>Deposit</span><span>Release</span></div>' +
        choices(steps) + "</div>";
    },
    briefing: function () {
      return '<div class="timeline"><p class="fine">Example briefing. Choose from the note you just read.</p>' +
        choices([
          { id: "hit", label: "Food stalls only" },
          { id: "b1", label: "Craft stalls only" },
          { id: "b2", label: "Every stall in the hall" },
          { id: "b3", label: "No stalls until September" }
        ]) + "</div>";
    }
  };

  function photo(src, alt, hit, zoom) {
    var box = hit
      ? '<button type="button" class="photo-hit" data-id="hit" data-x="' + hit.x + '" data-y="' + hit.y + '" data-w="' + hit.w + '" data-h="' + hit.h + '" aria-label="Answer row"></button>'
      : "";
    return '<div class="photo-wrap"' + (zoom ? ' data-zoom="' + zoom + '"' : "") + '><div class="photo-stage"><img src="' + src + '" alt="' + esc(alt) + '">' + box + "</div></div>" +
      (zoom ? '<p class="fine photo-pan">Swipe the photo to see the rest.</p>' : "");
  }

  function placePhotoHit(stage) {
    var wrap = stage.querySelector(".photo-wrap");
    var img = stage.querySelector(".photo-wrap img");
    var hitBtn = stage.querySelector(".photo-hit");
    if (!img) return;
    function place() {
      if (wrap && wrap.dataset.zoom && window.matchMedia("(max-width: 640px)").matches) {
        img.style.width = wrap.dataset.zoom + "%";
      } else {
        img.style.width = "";
      }
      if (!hitBtn) return;
      var W = img.clientWidth;
      var H = img.clientHeight;
      if (!W || !H) return;
      var x = +hitBtn.dataset.x, y = +hitBtn.dataset.y, w = +hitBtn.dataset.w, h = +hitBtn.dataset.h;
      hitBtn.style.left = (x / 100 * W) + "px";
      hitBtn.style.top = (y / 100 * H) + "px";
      hitBtn.style.width = (w / 100 * W) + "px";
      hitBtn.style.height = (h / 100 * H) + "px";
    }
    if (img.complete && img.clientWidth) place();
    img.addEventListener("load", place);
    requestAnimationFrame(place);
  }

  function creditAlsager() {
    return '<a href="https://commons.wikimedia.org/wiki/File:Alsager_-_library_opening_times_-_Apr_2025.jpg">Alsager Library opening times</a> · Dominic Nelson · CC BY-SA 4.0 · cropped';
  }

  rounds = [
    { type: "Scanning", kind: "created", prompt: "Which running arrival is the earliest one before 9?", answer: "hit", html: created.timetable, why: "The earlier York and Cardiff arrivals are cancelled. The Sheffield and Exeter departures are not arrivals. The running arrival before 9 is the one to tap." },
    { type: "Scanning", kind: "photo", prompt: "Read the board. Then choose the weekday that closes earliest.", answer: "hit", viewThenChoose: true, choices: [
      { id: "hit", label: "Thursday, 1:00 pm" }, { id: "c1", label: "Wednesday, 5:00 pm" }, { id: "c2", label: "Friday, 5:00 pm" }, { id: "c3", label: "Saturday, 1:00 pm" }
    ], html: function () {
      return photo("assets/photos/alsager-library.jpg", "Alsager Library opening times", null);
    }, credit: creditAlsager(), why: "Thursday closes at 1:00 pm. Saturday also closes at 1:00 pm, but the question asks for a weekday." },
    { type: "Preview", kind: "created", prompt: "A trader asks whether the weekly charge went up. Which part answers that?", answer: "hit", html: created.previewPage, why: "The rent section says the pitch charge stayed at £42. The new cost is only the optional socket." },
    { type: "Scanning", kind: "photo", prompt: "Read the special. Then choose its price.", answer: "hit", viewThenChoose: true, choices: [
      { id: "hit", label: "21,00 / 26,00" }, { id: "c1", label: "16,00" }, { id: "c2", label: "21,00" }, { id: "c3", label: "26,00" }
    ], html: function () {
      return photo("assets/photos/crocodile-menu.jpg", "Crocodile Cafe specials menu", null, 170);
    }, credit: '<a href="https://commons.wikimedia.org/wiki/File:Menu_of_Crocodile_Cafe,_Saltdean_(5)_2024-08-20.jpg">Crocodile Cafe menu</a> · Andy Li · CC0 · cropped', why: "Scoglio is 21,00 / 26,00. The burrata above it is 16,00." },
    { type: "Memory palace", kind: "created", prompt: "Place each item on the route. Then you will walk it back.", answer: "palace", html: function () { return created.palace("place", {}); }, palace: true, why: "The route only works if each item stays where you put it." },
    { type: "Scanning", kind: "created", prompt: "After the deposit, what is still owed?", answer: "hit", html: created.invoice, why: "The balance due is the subtotal minus the deposit. The old quote and the subtotal are not the amount still owed." },
    { type: "Scanning", kind: "photo", prompt: "Read the weekday times. Then choose the first departure from Ventnor Boots.", answer: "hit", viewThenChoose: true, choices: [
      { id: "hit", label: "0945" }, { id: "c1", label: "1045" }, { id: "c2", label: "0949" }, { id: "c3", label: "1145" }
    ], html: function () {
      return photo("assets/photos/ventnor-bus.jpg", "Ventnor route 31 timetable", null, 140);
    }, credit: '<a href="https://commons.wikimedia.org/wiki/File:Ventnor_Boots_bus_stop_route_31_timetable_in_December_2011.JPG">Ventnor Boots route 31 timetable</a> · Editor5807 · CC BY-SA 3.0 · cropped', why: "The Ventnor Boots row starts at 0945. 0949 is the next stop, not the first departure from Boots." },
    { type: "Recall", kind: "created", prompt: "Read the deal. Then put back the step that delayed completion.", answer: "hit", passage: function () {
      return variant % 2 === 0
        ? "Example only. North Quay agreed heads of terms on 3 March. The survey came back on 18 March. On 26 March the lender asked for a fresh valuation, so exchange waited until 2 April. Completion moved to 29 April."
        : "Example only. The offer on Mill Lane was accepted on 6 May. Searches came back on 20 May. On 28 May the buyer asked for a roof report, so exchange waited until 11 June. The keys were handed over on 3 July.";
    }, html: created.deal, why: "Completion slipped because of the extra check after the survey or searches, before exchange." },
    { type: "Scanning", kind: "photo", prompt: "Read the sign. Then choose the Saturday hours.", answer: "hit", viewThenChoose: true, choices: [
      { id: "hit", label: "10.00am – 1.00pm" }, { id: "c1", label: "9.00am – 5.00pm" }, { id: "c2", label: "9.00am – 1.00pm" }, { id: "c3", label: "10.00am – 5.00pm" }
    ], html: function () {
      return photo("assets/photos/penzance-library.jpg", "Penzance library sign", null);
    }, credit: '<a href="https://commons.wikimedia.org/wiki/File:Penzance_library_sign_(33226076648).jpg">Penzance library sign</a> · Libraries Team / Sheila Bennet, DCMS · CC BY 2.0 · cropped', why: "Saturday is 10.00am – 1.00pm. Monday to Friday is 9.00am – 5.00pm." },
    { type: "Preview", kind: "created", prompt: "Look for 6 seconds. Then pick the gist.", answer: "late", peek: 6000, html: created.previewPeek, gist: true, why: "The trial keeps independent shops open until 8 pm on Thursdays. The supermarket is outside it, and the last bus still leaves at 7:40." },
    { type: "Scanning", kind: "created", prompt: "Which clause lets the job stop without a breach?", answer: "hit", html: created.contract, why: "Clause 3 lets either side end the agreement in writing, with a month's warning." },
    { type: "Scanning", kind: "photo", prompt: "Tap the weekday hours.", answer: "hit", html: function () {
      return photo("assets/photos/garden-cafe.jpg", "Garden Cafe opening hours", { x: 16, y: 46, w: 68, h: 28 });
    }, credit: '<a href="https://commons.wikimedia.org/wiki/File:Menu_of_The_Garden_Caf%C3%A9_2023-05-21.jpg">The Garden Café board</a> · Andy Li · CC0 · cropped', why: "Monday to Friday is 8 to 4.30. Saturday and Sunday hours are not written." },
    { type: "Recall", kind: "created", prompt: "Read the flow. Then fill the missing step.", answer: "hit", passage: "Example only. A market buyer places the order. The stall then checks that the stock is there. Only after that does the buyer pay the deposit. The goods are released once the deposit shows.", html: created.process, why: "The stall checks stock after the order and before the deposit." },
    { type: "Scanning", kind: "created", prompt: "Which collection is missing from this yard notice?", answer: "none", html: created.missing, why: "The notice runs from Monday to Saturday. It never gives a Sunday collection." },
    { type: "Scanning", kind: "photo", prompt: "Tap the Piccadilly line.", answer: "none", html: function () {
      return photo("assets/photos/mile-end.jpg", "Mile End Underground signs", null);
    }, credit: '<a href="https://commons.wikimedia.org/wiki/File:Mile_End_Underground_signs.jpg">Mile End Underground signs</a> · Colin McLaughlin · CC0 · cropped', why: "The photo shows Mile End and Underground, not the Piccadilly line." },
    { type: "Preview", kind: "created", prompt: "You need the rule for moving a booking. Which part holds it?", answer: "hit", html: created.previewAsk, why: "The change rule sits under If plans change: one move, up to 48 hours before." },
    { type: "Scanning", kind: "created", prompt: "Which pack beats the loose price for the same goods?", answer: "hit", html: created.wholesale, why: "Compare the crate price with the loose price per kilo. One crate comes out cheaper." },
    { type: "Recall", kind: "created", prompt: "Read the note. Then say who the Sunday trial covers.", answer: "hit", passage: "Example only. The council will trial Sunday trading in the covered market from June, but only for food stalls. Craft stalls stay closed on Sundays until a review in September.", html: created.briefing, why: "The June trial is for food stalls. Craft stalls stay closed until the September review." },
    { type: "Scanning", kind: "created", prompt: "Which item was put off until a later meeting?", answer: "hit", html: created.agenda, why: "The Sunday trial was moved to the June meeting. It was first raised in January, which is not the same thing." },
    { type: "Preview", kind: "created", prompt: "Look for 6 seconds. Then pick the gist.", answer: "price", peek: 6000, html: created.previewSkim, gist: true, why: "Landings fell, but the price per box rose. Cafes are buying later, and the ice plant is the repair worry." }
  ];

  function intro() {
    stopTick();
    var last = S.loadVisuals();
    app.innerHTML = '<p class="vd-kicker">4 short sessions</p><h2 class="t-title">Visual drills</h2>' +
      "<p>Scan, preview, place, recall. Five rounds, then a pause.</p>" +
      "<p>If the answer is not on the picture, use Not here.</p>" +
      "<p class=\"fine\">These scores stay off the wpm history. Created boards are example layouts.</p>" +
      (last.length ? '<p class="fine">Last session: ' + last[last.length - 1].correct + "/" + last[last.length - 1].total +
        " · " + last[last.length - 1].seconds + " s</p>" : "") +
      '<button type="button" class="btn primary big" id="vdStart">Start</button>';
    document.getElementById("vdStart").addEventListener("click", function () {
      i = 0; results = []; variant = Math.floor(Math.random() * 2); sessionT0 = performance.now(); showRound();
    });
  }

  function gistChoices(r) {
    if (r.answer === "price") {
      return choices([
        { id: "price", label: "Fewer boxes landed, but each box sold for more." },
        { id: "g1", label: "The quay closed, so cafes stopped serving fish." },
        { id: "g2", label: "Landings rose, and local cafes bought first." },
        { id: "g3", label: "A public meeting has already set a repair date." }
      ]);
    }
    return choices([
      { id: "late", label: "Independent shops may stay open until 8 pm on Thursdays." },
      { id: "g1", label: "Every shop, including the supermarket, will open until 8 pm." },
      { id: "g2", label: "The last bus was moved to 8 pm for the trial." },
      { id: "g3", label: "Thursday hours are already back to 5:30." }
    ]);
  }

  function passageText(r) {
    return typeof r.passage === "function" ? r.passage() : r.passage;
  }

  function showRound() {
    locked = false;
    var r = rounds[i];
    var body = r.html();
    var extra = "";
    var pass = passageText(r);
    if (pass) extra = '<div class="passage" id="vdPassage"><p>' + esc(pass) + "</p></div>";
    var n = (i % BLOCK) + 1;
    app.innerHTML = '<div class="vd-top"><p class="vd-kicker">' + esc(r.type) + " · " + n + " / " + BLOCK +
      " · session " + (Math.floor(i / BLOCK) + 1) +
      '</p><span class="fine" id="vdTimer">0:00</span></div>' +
      '<p class="vd-prompt">' + esc(r.prompt) + "</p>" + extra +
      '<div class="vd-stage" id="vdStage">' + (pass || r.peek ? "" : body) + "</div>" +
      (r.gist || r.palace || r.passage ? "" : '<div class="btnrow"><button type="button" class="btn" id="vdNone">Not here</button></div>') +
      '<div id="vdFb"></div>';
    startTick();
    if (pass) {
      document.getElementById("vdStage").innerHTML = "";
      setTimeout(function () {
        var p = document.getElementById("vdPassage");
        if (p) p.hidden = true;
        document.getElementById("vdStage").innerHTML = body;
        bindRound(r);
      }, 9000);
    } else if (r.peek) {
      document.getElementById("vdStage").innerHTML = body;
      setTimeout(function () {
        document.getElementById("vdStage").innerHTML = gistChoices(r);
        bindRound(r);
      }, r.peek);
    } else if (r.viewThenChoose) {
      var stage = document.getElementById("vdStage");
      stage.innerHTML = body + '<button type="button" class="btn primary big" id="vdLooked">I have read it</button>';
      placePhotoHit(stage);
      document.getElementById("vdLooked").addEventListener("click", function () {
        stage.innerHTML = choices(r.choices);
        bindRound(r);
      });
    } else {
      bindRound(r);
      placePhotoHit(document.getElementById("vdStage"));
    }
  }

  function bindPalace(r) {
    var stage = document.getElementById("vdStage");
    var items = [
      { id: "ledger", label: "Ledger" },
      { id: "key", label: "Brass key" },
      { id: "seal", label: "Wax seal" },
      { id: "jar", label: "Sample jar" }
    ];
    var placed = {};
    var holding = null;
    var phase = "place";
    var ask = 0;
    var right = 0;
    var order = shuffle(items);
    function tray() {
      return '<div class="item-tray">' + items.map(function (it) {
        var done = placed[it.id] ? " placed" : "";
        return '<button type="button" class="item-chip' + done + '" data-item="' + it.id + '">' + it.label + "</button>";
      }).join("") + "</div>";
    }
    function draw() {
      stage.innerHTML = created.palace(phase === "recall" ? "recall" : "study", phase === "recall" ? {} : placed) +
        (phase === "place" ? tray() : "") +
        (phase === "place" ? '<p class="fine" id="palaceHint">Tap an item, then a spot. Each spot holds one item.</p>' : "") +
        "";
      var head = document.querySelector(".vd-prompt");
      if (head) head.textContent = phase === "recall"
        ? "Where did you put the " + order[ask].label.toLowerCase() + "?"
        : "Place each item on the route. Then you will walk it back.";
      if (phase === "place") {
        stage.querySelectorAll(".item-chip").forEach(function (b) {
          b.addEventListener("click", function () {
            if (placed[b.dataset.item]) return;
            holding = b.dataset.item;
            stage.querySelectorAll(".item-chip").forEach(function (c) { c.classList.toggle("on", c === b); });
          });
        });
        stage.querySelectorAll(".spot").forEach(function (el) {
          el.addEventListener("click", function () {
            if (!holding) return;
            var spot = el.getAttribute("data-id");
            var taken = Object.keys(placed).some(function (k) { return placed[k] === spot; });
            if (taken) return;
            placed[holding] = spot;
            holding = null;
            if (Object.keys(placed).length === 4) {
              phase = "recall";
              ask = 0;
            }
            draw();
          });
        });
      } else {
        stage.querySelectorAll(".spot").forEach(function (el) {
          el.addEventListener("click", function () {
            if (locked) return;
            if (el.getAttribute("data-id") === placed[order[ask].id]) right++;
            ask++;
            if (ask < order.length) draw();
            else finish(right === order.length, r, null, right + " of " + order.length + " places recalled.");
          });
        });
      }
    }
    draw();
  }

  function bindRound(r) {
    if (r.palace) { bindPalace(r); return; }
    var stage = document.getElementById("vdStage");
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
  }

  function finish(ok, r, el, extra) {
    locked = true;
    stopTick();
    var sec = (performance.now() - t0) / 1000;
    results.push({ ok: ok, seconds: sec, type: r.type, kind: r.kind });
    if (el && el.classList) el.classList.add(ok ? "hit" : "miss");
    var gap = document.querySelector(".flow .gap");
    if (gap && el && el.textContent) gap.textContent = el.textContent;
    var endBlock = (i + 1) % BLOCK === 0;
    var more = i + 1 < rounds.length;
    var label = !more ? "See score" : endBlock ? "Session score" : "Next";
    var fb = document.getElementById("vdFb");
    fb.innerHTML = '<div class="fb ' + (ok ? "ok" : "bad") + '">' + (ok ? "Yes." : "Not that.") + " " + esc(extra || r.why) +
      "</div>" + (r.credit ? '<p class="credit">' + r.credit + "</p>" : "") +
      '<button type="button" class="btn primary big" id="vdNext">' + label + "</button>";
    var next = document.getElementById("vdNext");
    next.addEventListener("click", function () {
      i++;
      if (i < rounds.length && i % BLOCK === 0) blockScore();
      else if (i < rounds.length) showRound();
      else score();
    });
    next.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function blockScore() {
    stopTick();
    var slice = results.slice(i - BLOCK, i);
    var correct = slice.filter(function (x) { return x.ok; }).length;
    app.innerHTML = '<p class="vd-kicker">Session ' + (i / BLOCK) + " of " + (rounds.length / BLOCK) + "</p>" +
      '<h2 class="t-title">Pause</h2>' +
      '<div class="result-grid"><div><b>' + correct + "/" + BLOCK + '</b><span>right in this session</span></div></div>' +
      '<p class="fine">Time and accuracy for the whole run are on the last screen.</p>' +
      '<button type="button" class="btn primary big" id="vdCont">Continue</button>';
    document.getElementById("vdCont").addEventListener("click", showRound);
  }

  function score() {
    stopTick();
    var correct = results.filter(function (x) { return x.ok; }).length;
    var seconds = (performance.now() - sessionT0) / 1000;
    var acc = Math.round(correct / results.length * 100);
    app.innerHTML = '<p class="vd-kicker">Full run</p><h2 class="t-title">Time and accuracy</h2>' +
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
