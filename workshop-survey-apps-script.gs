/**
 * Synergy 3D — Workshop Survey backend (Google Apps Script)
 *
 * Receives POSTs from /workshop-survey and appends each submission as a row
 * in a Google Sheet. Column headings are created automatically from the
 * incoming field names on the first submission — you do NOT need to add
 * headings by hand.
 *
 * SETUP
 * 1. Open the Google Sheet you want responses in → Extensions → Apps Script.
 * 2. Paste this file in (replace any existing Code.gs content).
 * 3. Set SHEET_ID below to your Sheet's ID (the long string in its URL
 *    between /d/ and /edit). You can leave it as '' if this script is bound
 *    to the sheet itself (opened via Extensions → Apps Script from the sheet).
 * 4. Deploy → New deployment → type "Web app".
 *       - Execute as: Me
 *       - Who has access: Anyone
 *    Copy the /exec URL — it must match SUBMIT_URL in the survey page.
 * 5. IMPORTANT: every time you EDIT this script you must redeploy
 *    (Deploy → Manage deployments → edit → Version: New version → Deploy),
 *    otherwise the old /exec keeps running the old code. This is the most
 *    common reason "data stopped saving".
 */

const SHEET_ID = '';            // '' = use the sheet this script is bound to
const SHEET_NAME = 'Responses'; // tab name; created if missing
const NOTIFY = true;            // email a copy of each submission?

function doPost(e) {
  try {
    // Form-urlencoded fields arrive in e.parameter.
    const data = (e && e.parameter) ? e.parameter : {};

    const ss = SHEET_ID
      ? SpreadsheetApp.openById(SHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

    // Lock so concurrent submissions don't collide.
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      // Read existing header row (row 1).
      const lastCol = sheet.getLastColumn();
      let headers = lastCol > 0
        ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].filter(String)
        : [];

      // Add any new field names as new columns.
      const incoming = Object.keys(data);
      const newCols = incoming.filter(k => headers.indexOf(k) === -1);
      if (newCols.length) {
        headers = headers.concat(newCols);
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        sheet.setFrozenRows(1);
      }

      // Build the row aligned to the header order.
      const row = headers.map(h => (h in data ? data[h] : ''));
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    if (NOTIFY && data.notify_email) {
      sendNotification_(data);
    }

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Lets you open the /exec URL in a browser to confirm it's deployed.
function doGet() {
  return json_({ ok: true, message: 'Synergy 3D workshop survey endpoint is live.' });
}

function sendNotification_(data) {
  const to = data.notify_email;
  const name = [data.first_name, data.last_name].filter(String).join(' ').trim() || 'A dentist';
  const subject = 'New workshop survey response — ' + name;
  const lines = Object.keys(data)
    .filter(k => k !== 'notify_email')
    .map(k => k + ': ' + data[k]);
  MailApp.sendEmail({
    to: to,
    subject: subject,
    body: lines.join('\n'),
    replyTo: data.email || undefined,
  });
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
