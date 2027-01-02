/* Visual-first enhancements. Facts stay in the original sections. */
(function () {
  var page = document.body.getAttribute("data-page") || "";
  var main = document.getElementById("main");
  if (!main) return;

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstChild;
  }
  function insertAfter(ref, node) {
    if (ref && ref.parentNode) ref.parentNode.insertBefore(node, ref.nextSibling);
    else main.insertBefore(node, main.firstChild);
  }

  function foldIntros() {
    main.querySelectorAll(".card.intro").forEach(function (card) {
      if (card.closest("details")) return;
      var det = document.createElement("details");
      det.className = "sec";
      det.innerHTML = "<summary><span>Notes on this page</span></summary>";
      var body = document.createElement("div");
      body.className = "sec-body";
      while (card.firstChild) body.appendChild(card.firstChild);
      det.appendChild(body);
      card.replaceWith(det);
    });
  }

  function rateClass(text) {
    if (/✅/.test(text)) return "ok";
    if (/🟡/.test(text)) return "mix";
    if (/❌/.test(text)) return "no";
    return "";
  }

  function bindCatalog() {
    var wrapCards = document.getElementById("catCards");
    var filters = document.getElementById("catFilters");
    var kinds = document.getElementById("catKinds");
    var empty = document.getElementById("catEmpty");
    if (!wrapCards || !filters) return;
    var cards = Array.prototype.slice.call(wrapCards.querySelectorAll(".pcard"));
    var rate = "all";
    var kind = "all";
    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var rateOk = rate === "all" || c.dataset.rate === rate;
        var kindOk = kind === "all" || c.dataset.cat === kind;
        c.hidden = !(rateOk && kindOk);
        if (!c.hidden) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
    }
    filters.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        filters.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        rate = b.dataset.f || "all";
        apply();
      });
    });
    var sel = kinds && kinds.querySelector("select");
    if (sel) {
      sel.addEventListener("change", function () {
        kind = sel.value;
        apply();
      });
    }
  }

  function catalogify() {
    var pages = { "videos.html": 1, "apps.html": 1, "repos.html": 1, "social.html": 1 };
    if (!pages[page]) return;
    if (document.getElementById("catCards")) {
      bindCatalog();
      return;
    }
    var tables = main.querySelectorAll("details.sec .tw table");
    if (!tables.length && page !== "social.html") return;
    var wrap = document.createElement("section");
    wrap.className = "card";
    wrap.innerHTML = '<h2>Browse</h2><div class="filters" id="catFilters"></div><label class="kindpick" id="catKinds">Kind <select id="catKind"></select></label><p class="fine" id="catEmpty" hidden>No cards match these filters.</p><div class="cards" id="catCards"></div>';
    var head = main.querySelector(".page-head");
    insertAfter(head, wrap);
    var cards = [];
    var cats = [];
    function catOf(node) {
      var det = node.closest("details");
      var sum = det && (det.querySelector("summary span") || det.querySelector("summary"));
      return sum ? sum.textContent.trim() : "";
    }
    function remember(cat) {
      if (cat && cats.indexOf(cat) < 0) cats.push(cat);
    }
    function addTable(table) {
      var cat = catOf(table);
      remember(cat);
      var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
      table.querySelectorAll("tbody tr").forEach(function (tr) {
        var cells = Array.prototype.map.call(tr.children, function (td) { return td.innerHTML; });
        var text = tr.textContent;
        var titleIdx = heads[0] === "#" ? 1 : 0;
        var title = cells[titleIdx] || cells[0] || "";
        var rating = "";
        cells.forEach(function (c) { if (/✅|🟡|❌|❓|DEAD|quiet|High|Medium|Low/.test(c) && !rating) rating = c; });
        var card = document.createElement("article");
        card.className = "pcard";
        card.dataset.rate = /✅/.test(text) ? "ok" : /🟡/.test(text) ? "mix" : /❌/.test(text) ? "no" : /❓/.test(text) ? "unk" : "all";
        card.dataset.cat = cat;
        function plain(html) { return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }
        function clip(text, n) {
          if (text.length <= n) return text;
          var cut = text.slice(0, n);
          var sp = cut.lastIndexOf(" ");
          return (sp > 24 ? cut.slice(0, sp) : cut) + "…";
        }
        var extras = [];
        if (page === "videos.html") extras = [cells[2], cells[3]];
        else if (page === "apps.html") extras = [cells[2], cells[3]];
        else if (page === "repos.html") extras = [cells[1] ? cells[1] + " stars" : "", cells[3]];
        else if (page === "social.html") extras = [cells[1]];
        else extras = cells.filter(function (c, idx) { return idx !== titleIdx; }).slice(0, 2);
        card.innerHTML = "<h3>" + title + "</h3>" +
          (cat ? '<p class="meta">' + cat.replace(/[&<>]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]; }) + "</p>" : "") +
          (rating ? '<p class="meta"><span class="rate ' + rateClass(rating) + '">' + plain(rating) + "</span></p>" : "") +
          extras.filter(Boolean).map(function (c) {
            var t = plain(c);
            t = clip(t, 120);
            return "<p>" + t.replace(/[&<>]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]; }) + "</p>";
          }).join("");
        cards.push(card);
      });
      var det = table.closest("details");
      if (det) det.open = false;
    }
    if (page === "social.html") {
      main.querySelectorAll("details.sec").forEach(function (det) {
        var cat = catOf(det);
        if (!/^[1-5]\./.test(cat)) return;
        det.querySelectorAll(".tw table").forEach(addTable);
        det.querySelectorAll(".sec-body > ul > li").forEach(function (li) {
          remember(cat);
          var card = document.createElement("article");
          card.className = "pcard";
          card.dataset.rate = "all";
          card.dataset.cat = cat;
          var strong = li.querySelector("strong");
          var rawTitle = li.textContent.trim().replace(/\s+/g, " ");
          var handle = rawTitle.match(/^@[^\s:]+/);
          var quote = rawTitle.replace(/^@\S+:\s*/, "").replace(/^["“]/, "").split(/["”]/)[0];
          var title = strong ? strong.textContent.replace(/:$/, "") : (handle && quote ? handle[0] + ": " + quote : rawTitle);
          if (title.length > 78) {
            var cut = title.slice(0, 78);
            var sp = cut.lastIndexOf(" ");
            title = (sp > 24 ? cut.slice(0, sp) : cut) + "…";
          }
          card.innerHTML = "<h3>" + title.replace(/[&<>]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]; }) + "</h3>" +
            '<p class="meta">' + cat.replace(/[&<>]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[ch]; }) + "</p>" +
            "<p>" + li.innerHTML + "</p>";
          cards.push(card);
        });
        det.open = false;
      });
    } else {
      tables.forEach(addTable);
    }
    var box = wrap.querySelector("#catCards");
    cards.forEach(function (c) { box.appendChild(c); });
    var filters = wrap.querySelector("#catFilters");
    var kinds = wrap.querySelector("#catKinds");
    var hasRates = cards.some(function (c) { return c.dataset.rate !== "all"; });
    if (!hasRates) filters.hidden = true;
    var rate = "all";
    var kind = "all";
    var empty = wrap.querySelector("#catEmpty");
    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var rateOk = rate === "all" || c.dataset.rate === rate;
        var kindOk = kind === "all" || c.dataset.cat === kind;
        c.hidden = !(rateOk && kindOk);
        if (!c.hidden) shown += 1;
      });
      empty.hidden = shown !== 0;
    }
    [["all", "All"], ["ok", "Supported / worth using"], ["mix", "Mixed"], ["no", "Not supported"], ["unk", "Unclear"]].forEach(function (f) {
      if (f[0] !== "all" && !cards.some(function (c) { return c.dataset.rate === f[0]; })) return;
      var b = document.createElement("button");
      b.type = "button"; b.textContent = f[1]; b.dataset.f = f[0];
      if (f[0] === "all") b.className = "on";
      b.addEventListener("click", function () {
        filters.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        rate = f[0];
        apply();
      });
      filters.appendChild(b);
    });
    if (cats.length > 1) {
      var sel = kinds.querySelector("select");
      [["all", "All kinds"]].concat(cats.map(function (c) { return [c, c]; })).forEach(function (f) {
        var opt = document.createElement("option");
        opt.value = f[0];
        opt.textContent = f[1];
        sel.appendChild(opt);
      });
      sel.addEventListener("change", function () {
        kind = sel.value;
        apply();
      });
    } else {
      kinds.hidden = true;
    }
  }

  function labelTables() {
    main.querySelectorAll("table").forEach(function (table) {
      var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) {
        return th.textContent.replace(/\s+/g, " ").trim();
      });
      if (!heads.length) return;
      table.querySelectorAll("tbody tr").forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (cell, i) {
          if (heads[i]) cell.setAttribute("data-label", heads[i]);
        });
      });
    });
  }

  function foldProgressLog() {
    if (page !== "progress.html") return;
    var table = main.querySelector(".tw");
    var card = table && table.closest(".card");
    if (!card || card.closest("details")) return;
    var det = document.createElement("details");
    det.className = "sec";
    det.innerHTML = "<summary><span>Tracking log</span></summary>";
    var body = document.createElement("div");
    body.className = "sec-body";
    card.replaceWith(det);
    body.appendChild(card);
    det.appendChild(body);
  }

  function evidenceLead() {
    if (page !== "evidence.html" && page !== "index.html") return;
    if (page === "index.html") return;
    if (document.getElementById("evidenceLead")) return;
    var block = el(
      '<section class="card viz" id="evidenceLead">' +
      "<h2>The findings, at a glance</h2>" +
      '<div class="range" aria-label="Typical adult reading range">' +
      '<div class="track"></div><div class="band" style="left:25%;width:48.3%"></div>' +
      '<div class="mark" style="left:46%"></div><div class="lab up" style="left:46%">238</div>' +
      '<div class="mark" style="left:53.3%"></div><div class="lab" style="left:53.3%">260</div>' +
      '<div class="lab" style="left:25%">175</div><div class="lab" style="left:73.3%">320</div>' +
      "</div>" +
      '<p class="fine">Most adults fall between about 175 and 320 wpm. Averages: 238 non-fiction, 260 fiction (Brysbaert, 2019). [1]</p>' +
      '<div class="eyes" style="margin-top:14px">' +
      "<strong>How eyes move</strong>" +
      '<svg class="eyesvg" viewBox="0 0 340 128" role="img" aria-label="Eyes jump from word to word, pause, and sometimes look back">' +
      '<text x="36" y="28" text-anchor="middle" font-size="13" fill="#1d1d1f">The</text>' +
      '<text x="108" y="28" text-anchor="middle" font-size="13" fill="#1d1d1f">harbour</text>' +
      '<text x="188" y="28" text-anchor="middle" font-size="13" fill="#1d1d1f">lights</text>' +
      '<text x="268" y="28" text-anchor="middle" font-size="13" fill="#1d1d1f">come on</text>' +
      '<circle cx="36" cy="52" r="5" fill="#059669"/><circle cx="108" cy="52" r="5" fill="#059669"/><circle cx="188" cy="52" r="5" fill="#059669"/><circle cx="268" cy="52" r="5" fill="#059669"/>' +
      '<path d="M44 52h56" stroke="#059669" stroke-width="2"/><path d="M116 52h64" stroke="#059669" stroke-width="2"/>' +
      '<path d="M196 52h64" stroke="#059669" stroke-width="2"/>' +
      '<path d="M180 68c-22 18-50 18-72 0" fill="none" stroke="#d97706" stroke-width="2"/>' +
      '<text x="12" y="104" font-size="13" fill="#3a3a3c">Green: jump, then a pause of about 250 ms</text>' +
      '<text x="12" y="122" font-size="13" fill="#3a3a3c">Amber: look back, 10–15% of eye movements</text>' +
      "</svg>" +
      '<p class="fine">Eye movements take no more than about 10% of reading time. [2][3][4]</p>' +
      "</div>" +
      '<p class="fine">Illustrative sketch, not measured data. As speed rises, comprehension usually falls. [2][3]</p>' +
      '<svg class="trade" viewBox="0 0 340 150" role="img" aria-label="Illustrative speed and comprehension trade-off">' +
      '<text x="12" y="16" font-size="12" fill="#6e6e73">More understood</text>' +
      '<text x="12" y="118" font-size="12" fill="#6e6e73">Less understood</text>' +
      '<polyline points="28,36 100,46 168,62 236,90 312,112" fill="none" stroke="#059669" stroke-width="3"/>' +
      '<text x="28" y="142" font-size="12" fill="#6e6e73">Slower</text>' +
      '<text x="286" y="142" font-size="12" fill="#6e6e73">Faster</text>' +
      "</svg>" +
      '<div class="verdicts">' +
      '<div class="vrow"><span>Most people read 200–300 wpm</span><b class="badge ok">Supported</b></div>' +
      '<div class="vrow"><span>“You think you read fast? You don’t.”</span><b class="badge no">Not supported</b></div>' +
      '<div class="vrow"><span>“Subvocalization holds you back”</span><b class="badge no">Not supported as a fix</b></div>' +
      '<div class="vrow"><span>“Slow eye movements hold you back”</span><b class="badge mix">Partly supported</b></div>' +
      '<div class="vrow"><span>“Your brain can handle way more”</span><b class="badge mix">Partly supported</b></div>' +
      '<div class="vrow"><span>“You don’t actually need to speak words in your head”</span><b class="badge no">Not supported</b></div>' +
      '<div class="vrow"><span>Flashing-word apps stop the internal voice</span><b class="badge no">Not supported</b></div>' +
      '<div class="vrow"><span>“Within a few weeks you’ll double your reading speed”</span><b class="badge no">Not supported as full reading</b></div>' +
      '<div class="vrow"><span>“With practice you can reach 500–1,000+ wpm”</span><b class="badge mix">Partly on speed, not on understanding</b></div>' +
      "</div>" +
      '<div class="help-tiles" style="margin-top:12px">' +
      "<div><strong>Vocabulary</strong><span>Familiar words are read faster. [2]</span></div>" +
      "<div><strong>Background</strong><span>Knowing the topic helps. [2]</span></div>" +
      "<div><strong>Read more</strong><span>Practice and varied texts. [2][3]</span></div>" +
      "<div><strong>Skim on purpose</strong><span>Good for gist or a fact. [2]</span></div>" +
      "<div><strong>Change gear</strong><span>Slow down when it matters. [2][3]</span></div>" +
      "<div><strong>Recall</strong><span>Testing beats rereading. [16]</span></div>" +
      "</div></section>"
    );
    insertAfter(main.querySelector(".page-head"), block);
  }

  function researchLead() {
    if (page === "review-capiomind-pace.html") claimJudge();
    if (page === "research-speed-reading.html") researchCheck();
  }

  function claimJudge() {
    var claims = [
      { q: "“Most people read at around 200–300 words per minute.”", key: "Backed", verdict: "Backed", why: "Roughly right. Adults read English non-fiction silently at about 238 WPM on average, with most between about 175 and 300 WPM (Brysbaert, 2019)." },
      { q: "Two things slow you down: subvocalization and slow eye movements.", key: "Hype", verdict: "Hype", why: "Reading speed is driven mainly by language processing, not eye control (Rayner et al., 2016)." },
      { q: "“You don’t actually need to ‘speak’ words in your head to understand them.”", key: "Hype", verdict: "Hype", why: "Inner speech plays a real part in identifying words and understanding them. Attempts to remove it impaired comprehension of reasonably difficult texts." },
      { q: "“If you stop the internal voice and let your eyes move faster, you can easily read 500–1,000 words per minute or more.”", key: "Hype", verdict: "Hype", why: "Doubling or tripling speed while understanding as well as at normal speed is unlikely. Rates above that mostly mean skimming." },
      { q: "Flashing words one at a time makes “your brain naturally stop the internal voice and just process what it sees.”", key: "Hype", verdict: "Hype", why: "RSVP removes preview and rereading. Even at 720 WPM, readers appeared to form sound-based representations of the words." },
      { q: "“Within a few weeks you’ll double your reading speed.”", key: "Hype", verdict: "Hype (some modest gains are possible)", why: "Practice helps, but “slowly and does not cause drastic increases in speed” (Rayner et al., 2016)." },
      { q: "Reading one flashing word at a time, as on the reel’s cover, works as well as normal reading.", key: "Partly", verdict: "Partly: usable at around normal speed, but not a route to much faster reading with full understanding", why: "At about normal speed, Spritz gave lower literal comprehension than normal reading (60% vs 72%) (Benedetto et al., 2015)." }
    ];
    var i = 0;
    var claimBox = document.getElementById("judgeClaim");
    var opts = document.getElementById("judgeOpts");
    var reveal = document.getElementById("judgeReveal");
    var next = document.getElementById("judgeNext");
    var overall = document.getElementById("judgeOverall");
    var progress = document.getElementById("judgeProgress");
    if (!claimBox || !opts || !reveal || !next || !overall) return;
    function paint() {
      var c = claims[i];
      progress.textContent = "Claim " + (i + 1) + " of " + claims.length;
      claimBox.innerHTML = "<p>" + c.q + "</p>";
      reveal.hidden = true;
      reveal.innerHTML = "";
      next.hidden = true;
      opts.hidden = false;
      opts.querySelectorAll("button").forEach(function (b) { b.removeAttribute("aria-disabled"); b.classList.remove("picked"); });
    }
    opts.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-disabled") === "true") return;
        var c = claims[i];
        var guess = b.getAttribute("data-guess");
        var match = guess === c.key;
        opts.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-disabled", "true"); });
        b.classList.add("picked");
        reveal.hidden = false;
        reveal.className = "judge-reveal " + (match ? "ok" : "miss");
        reveal.innerHTML = "<p><strong>Verdict: " + c.verdict + "</strong></p><p>" + c.why + "</p>" +
          (match ? "<p class=\"fine\">Your call matches this review.</p>" : "<p class=\"fine\">This review’s verdict is " + c.verdict + ".</p>");
        next.hidden = false;
        next.textContent = i === claims.length - 1 ? "See overall verdict" : "Next claim";
      });
    });
    next.addEventListener("click", function () {
      if (i < claims.length - 1) {
        i += 1;
        paint();
      } else {
        opts.hidden = true;
        next.hidden = true;
        overall.hidden = false;
        progress.textContent = "All 7 claims judged";
      }
    });
    paint();
  }

  function researchCheck() {
    var box = document.getElementById("researchCheck");
    var fb = document.getElementById("researchFb");
    var reveal = document.getElementById("spritzReveal");
    if (!box || !fb || !reveal) return;
    reveal.hidden = true;
    box.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("aria-disabled") === "true") return;
        var ok = b.getAttribute("data-ok") === "1";
        box.querySelectorAll("button").forEach(function (x) {
          x.setAttribute("aria-disabled", "true");
          if (x.getAttribute("data-ok") === "1") x.classList.add("hit");
          else if (x === b) x.classList.add("miss");
        });
        reveal.hidden = false;
        fb.hidden = false;
        fb.className = "fb " + (ok ? "ok" : "bad");
        fb.textContent = ok
          ? "Yes. Literal comprehension was 72% for normal reading and 60% with Spritz (Benedetto et al., 2015)."
          : "Normal reading was higher: 72% vs 60% with Spritz, at similar speeds of 200 vs 209 WPM (Benedetto et al., 2015).";
      });
    });
  }

  function mapLead() {
    if (page !== "map.html") return;
    if (main.querySelector(".rings")) return;
    var html = '<section class="card"><h2>Where Tempo can grow</h2><div class="rings">' +
      '<div class="ring core"><h3>Core</h3><p>Speed reading, tested honestly: norms, trade-off, RSVP, subvocalization.</p></div>' +
      '<div class="ring read"><h3>Reading smarter</h3><ul><li>Comprehension</li><li>Skimming and scanning</li><li>Vocabulary and background knowledge</li><li>Reading more</li></ul></div>' +
      '<div class="ring mem"><h3>Remembering</h3><ul><li>Memory palaces and mnemonics</li><li>Spaced repetition</li><li>Active recall</li></ul></div>' +
      '<div class="ring learn"><h3>Learning faster</h3><ul><li>Rapid skill learning</li><li>Note-taking</li><li>Focus and attention</li></ul></div>' +
      '<div class="ring speed"><h3>Other speeds</h3><ul><li>Listening at speed</li><li>Typing and input speed</li></ul></div>' +
      "</div></section>";
    insertAfter(main.querySelector(".page-head"), el(html));
    main.querySelectorAll("details.sec").forEach(function (det) { det.open = false; });
    var fig = main.querySelector(".mapfig");
    if (fig) {
      var det = document.createElement("details");
      det.className = "sec";
      det.innerHTML = "<summary><span>Original diagram</span></summary>";
      var body = document.createElement("div");
      body.className = "sec-body";
      fig.replaceWith(det);
      body.appendChild(fig);
      det.appendChild(body);
    }
  }

  function planPath() {
    if (page !== "plan.html") return;
    var boxes = document.querySelectorAll(".daybox");
    if (!boxes.length) return;
    var path = document.querySelector(".plan-path");
    var detail = document.getElementById("planDay");
    if (!path) {
      path = document.createElement("div");
      path.className = "plan-path";
      path.setAttribute("aria-label", "30-day path");
      boxes.forEach(function (b) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = b.dataset.day;
        path.appendChild(btn);
      });
    }
    if (!detail) {
      detail = document.createElement("div");
      detail.className = "plan-day";
      detail.id = "planDay";
    }
    var selected = null;
    function showDay(b) {
      selected = b;
      var task = b.closest(".day");
      var text = task ? task.querySelector(".dt") : null;
      detail.innerHTML = "<strong>Day " + b.dataset.day + "</strong><p>" + (text ? text.innerHTML : "") + "</p>";
      paint();
    }
    function paint() {
      var firstOpen = null;
      boxes.forEach(function (b, idx) {
        path.children[idx].classList.toggle("done", b.checked);
        path.children[idx].classList.toggle("picked", b === selected);
        if (!b.checked && firstOpen === null) firstOpen = idx;
      });
      Array.prototype.forEach.call(path.children, function (c) { c.classList.remove("now"); });
      if (firstOpen !== null) path.children[firstOpen].classList.add("now");
    }
    Array.prototype.forEach.call(path.children, function (btn, idx) {
      btn.addEventListener("click", function () {
        showDay(boxes[idx]);
        paint();
      });
    });
    boxes.forEach(function (b) { b.addEventListener("change", paint); });
    var bar = document.querySelector(".planbar");
    if (bar && !bar.contains(path)) {
      bar.appendChild(path);
      bar.appendChild(detail);
    }
    var start = null;
    boxes.forEach(function (b) { if (!start && !b.checked) start = b; });
    showDay(start || boxes[0]);
    paint();
  }

  function howArt(n) {
    var ink = "#1d1d1f", mute = "#6e6e73", acc = "#059669", soft = "#e8f8f1";
    var arts = {
      "1": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="8" y="10" width="78" height="72" rx="10" fill="#fff" stroke="' + acc + '"/><path d="M20 28h54M20 40h46M20 52h50" stroke="' + mute + '" stroke-width="3"/><path d="M96 46h28" stroke="' + acc + '" stroke-width="3"/><rect x="132" y="18" width="64" height="56" rx="12" fill="' + soft + '"/><text x="164" y="52" text-anchor="middle" font-size="13" fill="' + acc + '">look away</text><path d="M206 46h18" stroke="' + acc + '" stroke-width="3"/><rect x="228" y="22" width="44" height="48" rx="10" fill="#fff" stroke="' + acc + '"/><text x="250" y="50" text-anchor="middle" font-size="12" fill="' + ink + '">say it</text></svg>',
      "2": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="16" y="8" width="248" height="76" rx="10" fill="#fff" stroke="#d7e6de"/><rect x="28" y="18" width="120" height="12" rx="4" fill="' + acc + '"/><rect x="28" y="38" width="88" height="8" rx="3" fill="' + soft + '"/><rect x="28" y="52" width="160" height="8" rx="3" fill="#ececee"/><rect x="28" y="66" width="140" height="8" rx="3" fill="#ececee"/><text x="196" y="48" font-size="12" fill="' + acc + '">preview</text></svg>',
      "3": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="12" y="16" width="118" height="60" rx="12" fill="' + soft + '"/><text x="71" y="42" text-anchor="middle" font-size="13" fill="' + acc + '">1 skim</text><text x="71" y="60" text-anchor="middle" font-size="11" fill="' + mute + '">gist</text><path d="M140 46h20" stroke="' + acc + '" stroke-width="3"/><rect x="170" y="16" width="98" height="60" rx="12" fill="#fff" stroke="' + acc + '"/><text x="219" y="42" text-anchor="middle" font-size="13" fill="' + ink + '">2 read</text><text x="219" y="60" text-anchor="middle" font-size="11" fill="' + mute + '">key parts</text></svg>',
      "4": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="14" y="18" width="92" height="56" rx="12" fill="' + soft + '"/><text x="60" y="52" text-anchor="middle" font-size="22" fill="' + acc + '">?</text><path d="M116 46h24" stroke="' + acc + '" stroke-width="3"/><rect x="150" y="14" width="116" height="64" rx="10" fill="#fff" stroke="#d7e6de"/><path d="M164 32h88M164 46h72M164 60h80" stroke="' + mute + '" stroke-width="3"/><rect x="164" y="42" width="72" height="10" rx="3" fill="' + soft + '"/></svg>',
      "5": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="12" y="14" width="150" height="64" rx="10" fill="#fff" stroke="#d7e6de"/><path d="M26 32h110M26 46h96M26 60h104" stroke="' + mute + '" stroke-width="3"/><rect x="70" y="40" width="52" height="12" rx="3" fill="#fff7e6" stroke="#d97706"/><path d="M172 46h20" stroke="' + acc + '" stroke-width="3"/><rect x="200" y="16" width="66" height="60" rx="10" fill="' + soft + '"/><text x="233" y="42" text-anchor="middle" font-size="11" fill="' + acc + '">word</text><text x="233" y="58" text-anchor="middle" font-size="11" fill="' + mute + '">card</text></svg>',
      "6": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="20" y="12" width="240" height="68" rx="10" fill="#fff" stroke="#d7e6de"/><path d="M36 30h200M36 46h200M36 62h160" stroke="#ececee" stroke-width="6"/><rect x="36" y="40" width="120" height="12" rx="4" fill="' + soft + '"/><circle cx="168" cy="46" r="8" fill="' + acc + '"/><text x="196" y="50" font-size="12" fill="' + acc + '">pacer</text></svg>',
      "7": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="70" y="14" width="140" height="56" rx="12" fill="#fff" stroke="' + acc + '"/><text x="140" y="48" text-anchor="middle" font-size="20" fill="' + acc + '">harbour</text><text x="140" y="84" text-anchor="middle" font-size="11" fill="' + mute + '">one word · easy text</text></svg>',
      "8": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="16" y="12" width="110" height="68" rx="10" fill="#fff" stroke="#d7e6de"/><path d="M30 30h80M30 44h68M30 58h74" stroke="' + mute + '" stroke-width="3"/><path d="M136 46h18" stroke="' + acc + '" stroke-width="3"/><rect x="164" y="12" width="100" height="68" rx="10" fill="' + soft + '"/><path d="M178 32h70M178 46h54" stroke="' + acc + '" stroke-width="3"/><path d="M178 62h40" stroke="#d97706" stroke-width="3"/></svg>',
      "9": '<svg viewBox="0 0 280 92" aria-hidden="true"><circle cx="50" cy="46" r="18" fill="' + acc + '"/><text x="50" y="51" text-anchor="middle" font-size="12" fill="#fff">1</text><path d="M72 46h40" stroke="' + acc + '" stroke-width="3"/><circle cx="140" cy="46" r="18" fill="' + soft + '" stroke="' + acc + '"/><text x="140" y="51" text-anchor="middle" font-size="12" fill="' + acc + '">3</text><path d="M162 46h40" stroke="' + acc + '" stroke-width="3"/><circle cx="230" cy="46" r="18" fill="#fff" stroke="' + acc + '"/><text x="230" y="51" text-anchor="middle" font-size="12" fill="' + acc + '">7</text></svg>',
      "10": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="28" y="16" width="70" height="60" rx="12" fill="' + soft + '" stroke="' + acc + '"/><text x="63" y="50" text-anchor="middle" font-size="12" fill="' + acc + '">DND</text><rect x="120" y="20" width="132" height="52" rx="12" fill="#fff" stroke="' + acc + '"/><text x="186" y="42" text-anchor="middle" font-size="13" fill="' + acc + '">10 min</text><text x="186" y="58" text-anchor="middle" font-size="11" fill="' + mute + '">one text</text></svg>',
      "11": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="12" y="14" width="58" height="64" rx="10" fill="' + soft + '"/><text x="41" y="50" text-anchor="middle" font-size="11" fill="' + acc + '">door</text><path d="M74 46h16" stroke="' + acc + '" stroke-width="3"/><rect x="94" y="14" width="58" height="64" rx="10" fill="#fff" stroke="' + acc + '"/><text x="123" y="50" text-anchor="middle" font-size="11" fill="' + ink + '">shelf</text><path d="M156 46h16" stroke="' + acc + '" stroke-width="3"/><rect x="176" y="14" width="58" height="64" rx="10" fill="' + soft + '"/><text x="205" y="50" text-anchor="middle" font-size="11" fill="' + acc + '">sink</text><path d="M238 46h12" stroke="' + acc + '" stroke-width="3"/><rect x="252" y="28" width="18" height="36" rx="6" fill="#fff" stroke="' + acc + '"/></svg>',
      "12": '<svg viewBox="0 0 280 92" aria-hidden="true"><rect x="16" y="18" width="100" height="56" rx="12" fill="' + soft + '"/><text x="66" y="42" text-anchor="middle" font-size="16" fill="' + acc + '">1x</text><text x="66" y="60" text-anchor="middle" font-size="11" fill="' + mute + '">recall</text><path d="M126 46h24" stroke="' + acc + '" stroke-width="3"/><rect x="160" y="18" width="104" height="56" rx="12" fill="#fff" stroke="' + acc + '"/><text x="212" y="42" text-anchor="middle" font-size="16" fill="' + ink + '">1.5x</text><text x="212" y="60" text-anchor="middle" font-size="11" fill="' + mute + '">recall</text></svg>'
    };
    return arts[n] || "";
  }

  function drillVisuals() {
    if (page !== "drills.html") return;
    var host = document.getElementById("drillVisuals");
    if (!host) return;
    var items = [
      ["1", "60-second recall", "Read one screen. Look away. Say the point.", "Read one screen of text at your normal pace. Look away and say the main point in one sentence. Check. Trains comprehension and active recall."],
      ["2", "Preview then read", "Title, headings, first lines. Then read.", "Before reading, spend 30 seconds on the title, headings, first lines of paragraphs and any summary. Then read. Trains background structure, which helps you predict and skim well. Supported by the skimming research in Rayner et al. (2016)."],
      ["3", "Gear shift", "Skim for gist. Then read the important parts.", "Pick one article. First pass: skim for the gist in about half your normal time. Say the gist. Second pass: read the important parts at normal speed. Answer 3 questions. Trains changing speed on purpose, and knowing what skimming loses."],
      ["4", "Purpose first", "Write one question. Read to answer it.", "Before opening anything, write one question you want answered. Read to answer it. Trains selective reading. You go faster on the rest because you know what matters."],
      ["5", "Word bank", "Tap unknown words. Make a card later.", "While reading, tap or note any word you don't know. Later, look it up and make an Anki card: word on the front, meaning and your own sentence on the back. Trains vocabulary, one of the proven drivers of reading speed."],
      ["6", "Pacer, gently", "Guide the eyes. Keep it only if recall stays high.", "Use a finger or a cursor to guide your eyes down the page, a little faster than feels natural. Then check recall. Keep it only if recall stays at 80% or more. Trains steady pace and fewer distractions. It won't silence your inner voice, and it doesn't need to."],
      ["7", "RSVP check", "Easy text only. Stop if recall drops.", "Open an RSVP reader with an easy article at your normal wpm. Recall. Then try +10%. Recall again. Stop when recall drops below 80%. Trains finding your comfortable ceiling on easy text. Don't use RSVP for hard or important text."],
      ["8", "Blurting", "Write what you remember. Mark the gaps.", "After a section, on a blank note write everything you remember. Compare with the text. Mark the gaps. Trains retrieval practice. Popular on StudyTok, and backed by evidence."],
      ["9", "Spaced recall", "Recall later: day 1, 3 and 7.", "One day later, and again after 3 and 7 days, recall the main points of something you read before checking your notes. Trains long-term memory."],
      ["10", "Focus block", "One task. Note when the mind wanders.", "Phone on Do Not Disturb. Read for 10 minutes without switching apps. Note how many times your mind wandered. Trains attention. Mind-wandering causes rereading."],
      ["11", "Memory palace", "Place 5 points on a route. Walk it back.", "Pick 5 points from something you read. Place each as a vivid image at a spot on a route through your home. Walk the route in your head to recall them. Trains memory for lists and key points."],
      ["12", "Listen and compare", "1x, then 1.5x. Keep recall high.", "Listen to an article with text-to-speech at 1x, then 1.5x. After each, recall the main points. Find the fastest speed where recall stays high. Trains listening at speed, honestly measured."]
    ];
    function drillBody(n, fallback) {
      var h = main.querySelector('h3[id^="drill-' + n + '-"]');
      var p = h && h.nextElementSibling;
      return p && p.tagName === "P" ? p.innerHTML : fallback;
    }
    function bindHide() {
      host.querySelectorAll("[data-hide]").forEach(function (b) {
        b.addEventListener("click", function () {
          var box = b.closest(".try");
          var p = box.querySelector("p");
          var ans = box.querySelector("[data-ans]");
          if (p) p.hidden = true;
          b.hidden = true;
          if (ans) ans.hidden = false;
        });
      });
    }
    if (host.querySelector(".pcard")) {
      bindHide();
      return;
    }
    host.innerHTML = items.map(function (it) {
      var tryBox = "";
      if (it[0] === "1") {
        tryBox = '<details class="mini"><summary>Try a short version</summary><div class="try" data-try="1"><p>The harbour lights come on at dusk. Boats tie up, and the stallholders pack the last of the fish.</p><button type="button" class="btn" data-hide>Hide and say the point</button><p class="fine" hidden data-ans>Main point: the harbour closes for the night.</p></div></details>';
      }
      if (it[0] === "2") {
        tryBox = '<details class="mini"><summary>Try a short version</summary><div class="try" data-try="2"><p><strong>How bread is made</strong></p><p>Introduction · Ingredients · Method · How to store it</p><p class="fine">You need the steps. Which heading is worth reading first?</p></div></details>';
      }
      return '<article class="pcard"><div class="drill-viz">' + howArt(it[0]) +
        "<div><strong>" + it[0] + " · " + it[1] + "</strong><p class=\"fine\">" + it[2] + "</p></div></div>" +
        tryBox +
        '<details class="mini"><summary>How to do it</summary><p>' + drillBody(it[0], it[3]) + "</p></details></article>";
    }).join("");
    bindHide();
  }

  function baselineLead() {
    if (page !== "baseline-test.html") return;
    var form = document.getElementById("scoreForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var secs = Number(document.getElementById("scoreSecs").value);
      var ok = Number(document.getElementById("scoreOk").value);
      var out = document.getElementById("scoreOut");
      if (!secs || secs < 1 || ok < 0 || ok > 5 || isNaN(ok)) return;
      var wpm = Math.round(422 * 60 / secs);
      var pct = Math.round(ok / 5 * 100);
      var eff = Math.round(wpm * (ok / 5));
      document.getElementById("outWpm").textContent = String(wpm);
      document.getElementById("outPct").textContent = pct + "%";
      document.getElementById("outEff").textContent = String(eff);
      out.hidden = false;
    });
  }

  function closeLeadText() {
    if (page !== "evidence.html" && page !== "research-speed-reading.html" && page !== "review-capiomind-pace.html") return;
    main.querySelectorAll("details.sec").forEach(function (det) {
      var sum = det.querySelector("summary");
      var label = sum ? sum.textContent : "";
      if (/60-second version|Key source|Who is capiomind/.test(label)) det.open = false;
    });
  }

  foldIntros();
  catalogify();
  labelTables();
  foldProgressLog();
  evidenceLead();
  researchLead();
  mapLead();
  planPath();
  drillVisuals();
  baselineLead();
  closeLeadText();
})();
