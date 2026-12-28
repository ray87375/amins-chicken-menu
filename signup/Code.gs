/** @OnlyCurrentDoc  This script can only open this one sheet. */
/* Saves sign-ups from the menu's landing page into this Google Sheet. Free, no other service needed.

   Set up once:
   1. Open the Google Sheet "Amin's Customers". Keep it private: it holds personal details.
   2. In the sheet: Extensions > Apps Script. Delete what's there, paste this whole file, save.
   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy and approve.
   4. Copy the web app address (it ends in /exec) into SIGNUP_URL in menu.js.
   "Anyone" only lets the form add a row. Nobody can read the sheet through it. */

const HEAD = ["Signed up", "First name", "Last name", "Phone", "Email", "Status", "Last offer sent", "Offer used"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const text = (v, n) => String(v || "").trim().slice(0, n).replace(/^[=+\-@]+/, "");  // no formulas
    const row = [new Date(), text(d.first, 40), text(d.last, 40), text(d.phone, 15), text(d.email, 100), "Active"];
    if (!row[1] || !row[2] || !/^\d{8,15}$/.test(row[3])) return reply(false);

    lock.waitLock(10000);
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName("Customers") || book.insertSheet("Customers");
    if (!sheet.getLastRow()) { sheet.appendRow(HEAD); sheet.setFrozenRows(1); sheet.getRange("B:E").setNumberFormat("@"); }

    // One row per phone number. A repeat sign-up is accepted but never overwrites what's there.
    const n = sheet.getLastRow() - 1;
    const known = n > 0 && sheet.getRange(2, 4, n, 1).getDisplayValues().some(r => r[0] === row[3]);
    if (!known) sheet.appendRow(row);
    return reply(true);
  } catch (err) {
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
