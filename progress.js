/* Tempo progress history (reads results saved by the baseline test or added by hand). */
(function () {
  var S = window.TempoStore;
  var list = document.getElementById("histList");
  if (!list) return;
  var summary = document.getElementById("histSummary");
  var chart = document.getElementById("histChart");
  var count = document.getElementById("histCount");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function drawScatter(items) {
    var box = document.getElementById("histScatter");
    if (!box) return;
    if (!items.length) {
      box.hidden = false;
      box.innerHTML = '<div class="empty-viz"><svg viewBox="0 0 180 120" aria-hidden="true"><rect x="18" y="18" width="144" height="84" rx="12" fill="#e8f8f1"/><text x="90" y="68" text-anchor="middle" font-size="12" fill="#047857">No results yet</text></svg><p class="fine">No results yet. Take the <a href="drills.html#test">baseline test</a>, or add one by hand below. Speed and comprehension will show here together.</p></div>';
      return;
    }
    var W = 340, H = 190, L = 36, R = 14, T = 12, B = 28;
    var maxW = 500;
    var x = function (v) { return L + (W - L - R) * Math.min(v, maxW) / maxW; };
    var y = function (v) { return T + (H - T - B) * (1 - v / 100); };
    var dots = items.map(function (e) {
      return '<circle cx="' + x(e.wpm).toFixed(1) + '" cy="' + y(e.comp).toFixed(1) + '" r="5" fill="#059669"/>';
    }).join("");
    box.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Speed against comprehension">' +
      '<rect x="' + x(175).toFixed(1) + '" y="' + T + '" width="' + (x(320) - x(175)).toFixed(1) + '" height="' + (H - T - B) + '" fill="#e8f8f1"/>' +
      '<line x1="' + L + '" y1="' + y(80).toFixed(1) + '" x2="' + (W - R) + '" y2="' + y(80).toFixed(1) + '" stroke="#94a3b8" stroke-dasharray="3 3"/>' +
      '<text x="4" y="' + (y(100) + 4).toFixed(1) + '" font-size="10" fill="#6e6e73">100</text>' +
      '<text x="4" y="' + (y(80) + 4).toFixed(1) + '" font-size="10" fill="#6e6e73">80</text>' +
      '<text x="' + (W - 78) + '" y="' + (y(80) - 4).toFixed(1) + '" font-size="10" fill="#6e6e73">80% threshold</text>' + dots +
      '<text x="' + x(175).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="#6e6e73">175</text>' +
      '<text x="' + (x(320) - 16).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="#6e6e73">320</text>' +
      "</svg><p class=\"fine\">Shaded band: typical adult range, about 175–320 wpm. The 80% line is a practical threshold, not a scientific constant.</p>";
    box.hidden = false;
  }

  function drawChart(items) {
    if (items.length < 2) { chart.hidden = true; chart.innerHTML = ""; return; }
    var W = 340, H = 170, L = 34, R = 34, T = 12, B = 22;
    var maxW = Math.max.apply(null, items.map(function (e) { return e.wpm; })) * 1.15 || 1;
    var x = function (i) { return L + (W - L - R) * (items.length === 1 ? 0.5 : i / (items.length - 1)); };
    var yW = function (v) { return T + (H - T - B) * (1 - v / maxW); };
    var yC = function (v) { return T + (H - T - B) * (1 - v / 100); };
    var pw = items.map(function (e, i) { return x(i).toFixed(1) + "," + yW(e.wpm).toFixed(1); }).join(" ");
    var pc = items.map(function (e, i) { return x(i).toFixed(1) + "," + yC(e.comp).toFixed(1); }).join(" ");
    var dots = items.map(function (e, i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + yW(e.wpm).toFixed(1) + '" r="3.5" fill="#059669"/><circle cx="' + x(i).toFixed(1) + '" cy="' + yC(e.comp).toFixed(1) + '" r="3.5" fill="#94a3b8"/>'; }).join("");
    var y80 = yC(80).toFixed(1);
    chart.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="WPM and comprehension over time">' +
      '<line x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '" stroke="#e5e5e8"/>' +
      '<line x1="' + L + '" y1="' + y80 + '" x2="' + (W - R) + '" y2="' + y80 + '" stroke="#cbd5e1" stroke-dasharray="3 3"/>' +
      '<text x="' + (W - R + 3) + '" y="' + (+y80 + 4) + '" font-size="10" fill="#94a3b8">80%</text>' +
      '<polyline points="' + pw + '" fill="none" stroke="#059669" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<polyline points="' + pc + '" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/>' + dots +
      '<text x="2" y="' + (T + 8) + '" font-size="10" fill="#059669">' + Math.round(maxW) + '</text>' +
      '</svg><div class="legend"><span><i style="background:#059669"></i>WPM</span><span><i style="background:#94a3b8"></i>Comprehension %</span></div>';
    chart.hidden = false;
  }

  function render() {
    var items = S.load().filter(function (e) { return typeof e.wpm === "number" && e.type !== "visual"; }).slice().sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
    count.textContent = items.length ? items.length + (items.length === 1 ? " result" : " results") : "";
    drawScatter(items);
    renderVisuals();
    var actions = document.querySelector("#history .btnrow");
    if (actions) actions.hidden = !items.length;
    if (!items.length) {
      summary.innerHTML = "";
      chart.hidden = true;
      list.innerHTML = "";
      return;
    }
    var first = items[0], last = items[items.length - 1];
    var best = items.reduce(function (m, e) { return e.eff > m.eff ? e : m; }, items[0]);
    summary.innerHTML = '<div><b>' + S.round(first.wpm) + '</b><span>first WPM · ' + S.round(first.comp) + '%</span></div>' +
      '<div><b>' + S.round(last.wpm) + '</b><span>latest WPM · ' + S.round(last.comp) + '%</span></div>' +
      '<div><b>' + S.round(best.eff) + '</b><span>best effective rate</span></div>';
    drawChart(items);
    list.innerHTML = '<ul class="hist">' + items.slice().reverse().map(function (e) {
      return '<li><div><strong>' + esc(e.drill || "Result") + '</strong><div class="meta">' + esc(S.fmtDate(e.date)) +
        (e.seconds ? " · " + esc(e.seconds) + " s" : "") + (e.recall ? "<br>Recall: " + esc(e.recall) : "") + (e.notes ? "<br>" + esc(e.notes) : "") + '</div></div>' +
        '<div class="nums">' + S.round(e.wpm) + ' WPM · ' + S.round(e.comp) + '%<div class="meta">effective ' + S.round(e.eff) + '</div></div>' +
        '<button type="button" class="del" data-id="' + esc(e.id) + '" aria-label="Delete this result">Delete</button></li>';
    }).join("") + "</ul>";
    list.querySelectorAll(".del").forEach(function (b) {
      b.addEventListener("click", function () { if (confirm("Delete this result?")) { S.remove(b.dataset.id); render(); } });
    });
  }

  function renderVisuals() {
    var box = document.getElementById("visualList");
    if (!box) return;
    var items = S.loadVisuals();
    if (!items.length) {
      box.innerHTML = '<p class="empty">No visual drill sessions yet. Try the <a href="visuals.html">visual drills</a>.</p>';
      return;
    }
    box.innerHTML = '<ul class="hist">' + items.slice().reverse().map(function (e) {
      return "<li><div><strong>Visual drills</strong><div class=\"meta\">" + esc(S.fmtDate(e.date)) + " · " + esc(e.seconds) + " s</div></div>" +
        '<div class="nums">' + esc(e.correct) + "/" + esc(e.total) + " · " + esc(e.acc) + "%</div></li>";
    }).join("") + "</ul>";
  }

  document.getElementById("histClear").addEventListener("click", function () {
    if (S.load().length && confirm("Clear all saved results on this device?")) { S.clear(); render(); }
  });
  document.getElementById("histExport").addEventListener("click", function () {
    var items = S.load();
    var txt = "Date | Drill | WPM | Comprehension % | Effective rate | Notes\n" + items.map(function (e) {
      return [S.fmtDate(e.date), e.drill, S.round(e.wpm), S.round(e.comp), S.round(e.eff), [e.recall ? "Recall: " + e.recall : "", e.notes || ""].filter(Boolean).join(" · ")].join(" | ");
    }).join("\n");
    var btn = this;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy results as text"; }, 1500); }, function () { prompt("Copy your results:", txt); });
    } else { prompt("Copy your results:", txt); }
  });
  var form = document.getElementById("manualForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var wpm = parseFloat(f.get("wpm")), comp = parseFloat(f.get("comp"));
    if (!(wpm > 0) || !(comp >= 0 && comp <= 100)) return;
    S.add({ id: String(Date.now()) + Math.random().toString(16).slice(2, 6), date: new Date().toISOString(), type: "manual", drill: String(f.get("drill") || "Drill").trim(),
      wpm: S.round(wpm, 1), comp: S.round(comp, 1), eff: S.round(wpm * comp / 100, 1), notes: String(f.get("notes") || "").trim() });
    form.reset(); render();
  });
  render();
})();
