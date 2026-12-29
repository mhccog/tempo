/* Tempo interactive baseline test: timer → questions → recall → automatic scoring. */
(function () {
  var app = document.getElementById("testApp");
  var dataEl = document.getElementById("testData");
  if (!app || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var S = window.TempoStore;
  var state = {};

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function steps(n) { var h = '<div class="steps" aria-hidden="true">'; for (var i = 1; i <= 4; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>'; return h + "</div>"; }
  function fmt(sec) { var m = Math.floor(sec / 60), s = sec - m * 60; return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1); }
  function top() { var el = document.getElementById("test"); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }

  function intro() {
    stopTick();
    var last = S.load().filter(function (e) { return e.type === "baseline"; });
    app.innerHTML = steps(1) +
      '<p class="t-kicker">Baseline reading test</p><h2 class="t-title">' + esc(D.title) + '</h2>' +
      '<p>Read silently, at your normal pace. Don\'t try to go fast. This is a baseline, not a race.</p>' +
      '<ul><li>Tap <strong>Start reading</strong>. The timer starts and the passage appears.</li>' +
      '<li>Read the passage once (' + D.words + ' words, not counting the title).</li>' +
      '<li>Tap <strong>I\'ve finished</strong> as soon as you finish the last word. The passage is hidden.</li>' +
      '<li>Answer all 5 questions from memory, then do a short recall check.</li></ul>' +
      (last.length ? '<p class="fine">Last baseline: ' + S.round(last[last.length - 1].wpm) + ' WPM · ' + S.round(last[last.length - 1].comp) + '% comprehension · ' + esc(S.fmtDate(last[last.length - 1].date)) + '</p>' : '') +
      '<button type="button" class="btn primary big" id="startBtn">Start reading</button>' +
      '<p class="fine">Repeat the test 3 times at the start on new passages and average the results, says the protocol in drills.md. This passage is the same each time, so re-reading it can inflate speed.</p>';
    document.getElementById("startBtn").addEventListener("click", reading);
  }

  var t0 = 0, tick = null;
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  function reading() {
    state = { answers: {} };
    app.innerHTML = steps(2) +
      '<p class="t-kicker">Reading</p><div class="timer running" id="timer" role="timer">0:00.0</div>' +
      '<div class="passage"><h3>' + esc(D.title) + '</h3><p class="pnote"><em>' + esc(D.note) + '</em></p>' +
      D.paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div>' +
      '<button type="button" class="btn primary big" id="doneBtn">I\'ve finished</button>';
    t0 = performance.now();
    var timer = document.getElementById("timer");
    tick = setInterval(function () { timer.textContent = fmt((performance.now() - t0) / 1000); }, 100);
    document.getElementById("doneBtn").addEventListener("click", function () {
      state.seconds = (performance.now() - t0) / 1000;
      stopTick();
      questions();
    });
    top();
  }

  function questions() {
    var h = steps(3) + '<p class="t-kicker">Questions</p><h2 class="t-title">Answer from memory</h2>' +
      '<p>' + esc(D.intro) + ' Your time: <strong>' + fmt(state.seconds) + '</strong>.</p><form id="qForm">';
    D.questions.forEach(function (q) {
      h += '<fieldset class="q"><legend>' + q.n + '. ' + esc(q.q) + '</legend>' +
        q.opts.map(function (o) { return '<label class="opt"><input type="radio" name="q' + q.n + '" value="' + o.k + '"><span class="k">' + o.k + ')</span><span>' + esc(o.t) + '</span></label>'; }).join("") +
        '</fieldset>';
    });
    h += '<button type="submit" class="btn primary big" id="qNext" disabled>Next: recall</button></form>';
    app.innerHTML = h;
    var form = document.getElementById("qForm");
    form.addEventListener("change", function () {
      var n = form.querySelectorAll("input:checked").length;
      document.getElementById("qNext").disabled = n < D.questions.length;
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      D.questions.forEach(function (q) { var c = form.querySelector('input[name="q' + q.n + '"]:checked'); state.answers[q.n] = c ? c.value : null; });
      recall();
    });
    top();
  }

  function recall() {
    var tpl = document.getElementById("sayTpl");
    app.innerHTML = steps(4) + '<p class="t-kicker">Recall check</p><h2 class="t-title">Say the main point in one sentence</h2>' +
      '<p>Look away and say, or type, the main point of the passage in one sentence. Then see your score.</p>' +
      '<label for="recallText" class="fine">Your one-sentence recall (optional, saved with the result)</label>' +
      '<textarea id="recallText" class="recall" placeholder="The passage was mainly about…"></textarea>' +
      (tpl ? tpl.innerHTML : '') +
      '<button type="button" class="btn primary big" id="scoreBtn">See my score</button>';
    document.getElementById("scoreBtn").addEventListener("click", function () {
      state.recall = document.getElementById("recallText").value.trim();
      results();
    });
    top();
  }

  function scatterSvg(wpm, comp) {
    var W = 320, H = 180, L = 36, R = 12, T = 12, B = 28;
    var maxW = 500;
    var x = function (v) { return L + (W - L - R) * Math.min(v, maxW) / maxW; };
    var y = function (v) { return T + (H - T - B) * (1 - v / 100); };
    var x175 = x(175), x320 = x(320), y80 = y(80);
    return '<div class="scatter"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Speed against comprehension">' +
      '<rect x="' + x175.toFixed(1) + '" y="' + T + '" width="' + (x320 - x175).toFixed(1) + '" height="' + (H - T - B) + '" fill="#e8f8f1"/>' +
      '<line x1="' + L + '" y1="' + y80.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y80.toFixed(1) + '" stroke="#94a3b8" stroke-dasharray="3 3"/>' +
      '<text x="4" y="' + (y(100) + 4).toFixed(1) + '" font-size="10" fill="#6e6e73">100</text>' +
      '<text x="4" y="' + (y80 + 4).toFixed(1) + '" font-size="10" fill="#6e6e73">80</text>' +
      '<text x="' + (W - R - 78) + '" y="' + (y80 - 4).toFixed(1) + '" font-size="10" fill="#6e6e73">80% threshold</text>' +
      '<circle cx="' + x(wpm).toFixed(1) + '" cy="' + y(comp).toFixed(1) + '" r="6" fill="#059669"/>' +
      '<text x="' + x175.toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="#6e6e73">175</text>' +
      '<text x="' + (x320 - 16).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="#6e6e73">320</text>' +
      "</svg><p class=\"fine\">Shaded band: typical adult range, about 175–320 wpm. The 80% line is a practical threshold, not a scientific constant.</p></div>";
  }

  function band(comp) {
    if (comp >= 80) return "You understood it. This speed is a real reading speed.";
    if (comp >= 60) return "Partial understanding. Try a slightly slower pace next time.";
    return "Too fast for this text, or the text was hard. Slow down.";
  }

  function results() {
    var correct = 0;
    var rows = D.questions.map(function (q) {
      var k = D.key[q.n], a = state.answers[q.n], ok = a === k.k;
      if (ok) correct++;
      var chosen = q.opts.filter(function (o) { return o.k === a; })[0];
      return '<li class="' + (ok ? "ok" : "bad") + '"><strong>' + q.n + '.</strong> ' + (ok ? "✅ Correct" : "❌ Your answer: " + esc(a || "none")) +
        (ok ? "" : (chosen ? " (" + esc(chosen.t) + ")" : "")) + '<span class="small">Answer: ' + k.k + ": " + esc(k.t) + " · " + esc(k.where) + '</span></li>';
    }).join("");
    var wpm = D.words / state.seconds * 60;
    var comp = correct / D.questions.length * 100;
    var eff = wpm * comp / 100;
    state.result = { wpm: wpm, comp: comp, eff: eff, correct: correct };
    app.innerHTML = steps(4) + '<p class="t-kicker">Your result</p><h2 class="t-title">Speed and comprehension, together</h2>' +
      '<div class="result-grid"><div><b>' + S.round(wpm) + '</b><span>WPM</span></div><div><b>' + S.round(comp) + '%</b><span>comprehension (' + correct + '/5)</span></div><div><b>' + S.round(eff) + '</b><span>effective rate</span></div></div>' +
      scatterSvg(wpm, comp) +
      '<p class="fine">Time: ' + fmt(state.seconds) + ' · WPM = ' + D.words + ' × 60 ÷ seconds · Effective reading rate = WPM × comprehension (as a decimal).</p>' +
      '<p class="verdict-line">' + band(comp) + '</p>' +
      '<p class="fine">Adults average about 238 WPM (non-fiction) and 260 WPM (fiction). Most fall between about 175 and 320 WPM (Brysbaert, 2019). The 80% line matches the goal PACE uses. It\'s a practical threshold, not a scientific constant.</p>' +
      (state.recall ? '<p><strong>Your recall:</strong> ' + esc(state.recall) + '</p>' : '') +
      '<h3>Answers</h3><ul class="answers">' + rows + '</ul>' +
      '<div class="btnrow"><button type="button" class="btn primary" id="saveBtn">Save to progress</button><a class="btn" href="progress.html">See progress</a><button type="button" class="btn" id="againBtn">Try again</button></div>' +
      '<p class="fine" id="saveMsg"></p>';
    document.getElementById("saveBtn").addEventListener("click", function () {
      var ok = S.add({ id: String(Date.now()) + Math.random().toString(16).slice(2, 6), date: new Date().toISOString(), type: "baseline", drill: "Baseline test",
        words: D.words, seconds: S.round(state.seconds, 1), wpm: S.round(wpm, 1), comp: S.round(comp, 1), eff: S.round(eff, 1), correct: correct, total: 5,
        answers: state.answers, recall: state.recall || "" });
      this.disabled = true; this.textContent = ok ? "Saved" : "Couldn't save";
      document.getElementById("saveMsg").textContent = ok ? "Saved on this device. See it on the Progress page." : "This browser blocked saving (localStorage).";
    });
    document.getElementById("againBtn").addEventListener("click", intro);
    top();
  }

  intro();
})();
