/* Tempo site behaviour: More sheet, plan ticks, service worker. */
(function () {
  var btn = document.getElementById("moreBtn");
  var sheet = document.getElementById("moreSheet");
  var bg = document.getElementById("sheetBg");
  function setSheet(open) {
    if (!sheet) return;
    sheet.hidden = !open; bg.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (btn) {
    btn.addEventListener("click", function () { setSheet(sheet.hidden); });
    bg.addEventListener("click", function () { setSheet(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setSheet(false); });
  }

  // 30-day plan ticks
  var boxes = document.querySelectorAll(".daybox");
  if (boxes.length) {
    var PKEY = "tempo.plan.v1";
    var done = {};
    try { done = JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (e) { done = {}; }
    var count = document.getElementById("planCount");
    var bar = document.getElementById("planBar");
    function refresh() {
      var n = 0;
      boxes.forEach(function (b) { b.checked = !!done[b.dataset.day]; if (b.checked) n++; });
      if (count) count.textContent = n + " of " + boxes.length + " days ticked";
      if (bar) bar.style.width = (n / boxes.length * 100) + "%";
    }
    boxes.forEach(function (b) {
      b.addEventListener("change", function () {
        if (b.checked) done[b.dataset.day] = true; else delete done[b.dataset.day];
        try { localStorage.setItem(PKEY, JSON.stringify(done)); } catch (e) {}
        refresh();
      });
    });
    var reset = document.getElementById("planReset");
    if (reset) reset.addEventListener("click", function () {
      if (!confirm("Clear all ticked days?")) return;
      done = {}; try { localStorage.removeItem(PKEY); } catch (e) {} refresh();
    });
    refresh();
  }

  function addVisualsNav() {
    var page = document.body.getAttribute("data-page") || "";
    var top = document.querySelector(".topnav");
    if (top && !top.querySelector('a[href="visuals.html"]')) {
      var a = document.createElement("a");
      a.href = "visuals.html";
      a.textContent = "Visuals";
      if (page === "visuals.html") a.setAttribute("aria-current", "page");
      var test = top.querySelector('a[href="drills.html"]');
      if (test && test.nextSibling) top.insertBefore(a, test.nextSibling);
      else top.appendChild(a);
    }
    var grid = document.querySelector(".sheet-grid");
    if (grid && !grid.querySelector('a[href="visuals.html"]')) {
      var b = document.createElement("a");
      b.href = "visuals.html";
      b.innerHTML = "<span>Visual drills</span>";
      if (page === "visuals.html") b.setAttribute("aria-current", "page");
      grid.insertBefore(b, grid.firstChild);
    }
  }
  addVisualsNav();

  if (!document.querySelector('script[src="site.js"]')) {
    var s = document.createElement("script");
    s.src = "site.js";
    document.body.appendChild(s);
  }

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
