/* Shared storage helpers for Tempo (localStorage only, stays on this device). */
window.TempoStore = (function () {
  var KEY = "tempo.results.v1";
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function add(entry) { var l = load(); l.push(entry); save(l); return l; }
  function remove(id) { save(load().filter(function (e) { return e.id !== id; })); }
  function clear() { save([]); }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return iso; }
  }
  function round(n, d) { var p = Math.pow(10, d || 0); return Math.round(n * p) / p; }
  var VKEY = "tempo.visuals.v1";
  function loadVisuals() {
    try { var v = JSON.parse(localStorage.getItem(VKEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function saveVisuals(list) {
    try { localStorage.setItem(VKEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function addVisual(entry) { var l = loadVisuals(); l.push(entry); saveVisuals(l); return l; }
  function clearVisuals() { saveVisuals([]); }
  return { load: load, save: save, add: add, remove: remove, clear: clear, fmtDate: fmtDate, round: round,
    loadVisuals: loadVisuals, saveVisuals: saveVisuals, addVisual: addVisual, clearVisuals: clearVisuals };
})();
