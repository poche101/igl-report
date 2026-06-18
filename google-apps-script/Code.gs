/**
 * Impact Group Leaders Report — Google Sheets receiver
 * --------------------------------------------------------
 * 1. Create a new Google Sheet.
 * 2. In the sheet, go to Extensions > Apps Script.
 * 3. Delete any starter code and paste in this entire file.
 * 4. Replace SHARED_SECRET below with a password of your choosing
 *    (use the same value as SHEET_WEBHOOK_SECRET in your Vercel env vars).
 * 5. Click Deploy > New deployment > select type "Web app".
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the deployment URL — that is your SHEET_WEBHOOK_URL.
 * 7. The first time it runs, Google will ask you to authorize the script.
 *
 * Every submission is appended as a new row with columns:
 * Timestamp | Week | Week ID | Leader's Name | Name of Member | Report
 *
 * "Week" and "Week ID" are computed by the app itself (server-side) at
 * submission time, using the ISO-8601 week (Monday–Sunday), so leaders
 * never have to pick a week themselves. "Week ID" (e.g. 2026-W25) sorts
 * and filters cleanly; "Week" (e.g. "Jun 15 – Jun 21, 2026") is for
 * humans skimming the sheet.
 */

const SHARED_SECRET = "Impact";
const SHEET_NAME = "Reports";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (SHARED_SECRET && data.secret !== SHARED_SECRET) {
      return respond({ ok: false, error: "Unauthorized." }, 401);
    }

    const leaderName = (data.leaderName || "").toString().trim();
    const memberName = (data.memberName || "").toString().trim();
    const report = (data.report || "").toString().trim();
    const weekLabel = (data.weekLabel || "").toString().trim();
    const weekId = (data.weekId || "").toString().trim();

    if (!leaderName || !memberName || !report) {
      return respond({ ok: false, error: "Missing required fields." }, 400);
    }

    const sheet = getOrCreateSheet();
    sheet.appendRow([
      new Date(),
      weekLabel,
      weekId,
      leaderName,
      memberName,
      report,
    ]);

    return respond({ ok: true });
  } catch (err) {
    return respond({ ok: false, error: String(err) }, 500);
  }
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getRange(1, 1).getValue() !== "Timestamp") {
    sheet.getRange(1, 1, 1, 6).setValues([
      ["Timestamp", "Week", "Week ID", "Leader's Name", "Name of Member", "Report"],
    ]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 160);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(3, 90);
    sheet.setColumnWidth(4, 160);
    sheet.setColumnWidth(5, 160);
    sheet.setColumnWidth(6, 420);
  }
  return sheet;
}

function respond(obj, code) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
