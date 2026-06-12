/* =====================================================================
   VIP მოწვევა — Google Apps Script backend
   Bound to a Google Sheet. Logs check-ins (doPost) and serves the
   admin board data (doGet, with JSONP support).
   Sheet columns: Timestamp | Name | Surname | Status
   ===================================================================== */

/**
 * Receives a check-in from the site and appends a row.
 * Body is plain JSON text: { name, surname, status }.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
  } catch (err) {
    // If we can't get the lock, still try to write below.
  }

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Create the header row if the sheet is empty.
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Surname", "Status"]);
    }

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = {};
      }
    }

    sheet.appendRow([
      new Date(),
      data.name || "",
      data.surname || "",
      data.status || "",
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

/**
 * Returns all check-ins (skipping the header) for the admin board.
 * If ?callback=fn is present, returns JSONP: fn({...}); else plain JSON.
 */
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var values = sheet.getDataRange().getValues();
  var rows = [];

  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    // skip fully empty rows
    if (!r[1] && !r[2] && !r[3]) continue;
    rows.push({
      timestamp: r[0] ? new Date(r[0]).toISOString() : "",
      name: r[1] || "",
      surname: r[2] || "",
      status: r[3] || "",
    });
  }

  var payload = JSON.stringify({ ok: true, rows: rows });
  var callback = e && e.parameter && e.parameter.callback;

  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + payload + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}
