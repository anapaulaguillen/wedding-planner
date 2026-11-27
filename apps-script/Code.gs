/**
 * Wedding tracker backend: stores the rows in this Google Sheet.
 * Setup: see README.md. Set the PASSCODE in Project Settings > Script properties.
 */
const COLS = ["id","cat","status","owner","due","price","extra","paid","t_es","t_en","nx_es","nx_en","d_es","d_en","order","updated"];
const EDITABLE = COLS.filter(c => c !== "id" && c !== "updated");

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Tracker");
  if (!sh) sh = ss.insertSheet("Tracker");
  if (sh.getLastRow() === 0) sh.appendRow(COLS);
  return sh;
}
function ok_(code) {
  const pass = PropertiesService.getScriptProperties().getProperty("PASSCODE");
  if (!pass) return true; // no PASSCODE set: anyone with the link can view and edit
  return String(code || "") === pass;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v; // never run text as a formula
  return v;
}
function rows_() {
  const v = sheet_().getDataRange().getValues(), h = v[0];
  return v.slice(1).filter(r => r[0] !== "").map(r => {
    const o = {};
    h.forEach((k, i) => {
      const x = r[i];
      o[k] = x instanceof Date ? Utilities.formatDate(x, "America/Guayaquil", "yyyy-MM-dd") : x;
    });
    return o;
  });
}
function doGet(e) {
  if (!ok_(e.parameter.code)) return out_({ error: "passcode" });
  return out_({ items: rows_() });
}
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return out_({ error: "bad_request" }); }
  if (!ok_(b.code)) return out_({ error: "passcode" });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_(), v = sh.getDataRange().getValues(), h = v[0];
    const idx = v.findIndex((r, i) => i > 0 && String(r[0]) === String(b.id));
    const now = new Date().toISOString();
    if (b.action === "update") {
      if (idx < 1) return out_({ error: "missing", items: rows_() });
      Object.keys(b.patch || {}).forEach(k => {
        const c = h.indexOf(k);
        if (c > 0 && EDITABLE.indexOf(k) >= 0) sh.getRange(idx + 1, c + 1).setValue(clean_(b.patch[k]));
      });
      const u = h.indexOf("updated");
      if (u >= 0) sh.getRange(idx + 1, u + 1).setValue(now);
    } else if (b.action === "add") {
      if (idx < 1) {
        const row = b.row || {};
        sh.appendRow(h.map(k => k === "id" ? String(b.id) : k === "updated" ? now : clean_(row[k])));
      }
    } else if (b.action === "delete") {
      if (idx > 0) sh.deleteRow(idx + 1);
    } else {
      return out_({ error: "bad_request" });
    }
    return out_({ items: rows_() });
  } finally {
    lock.releaseLock();
  }
}
