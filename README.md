# Impact Group Leaders Report

A simple, elegant form Impact Group leaders use to report on the welfare of
the members they follow up with. Submissions are written straight into a
Google Sheet so the ministry team can review them centrally.

---

## How it works

```
Leader fills form  →  Vercel (Next.js)  →  Google Apps Script  →  Google Sheet
```

There is no database. The Next.js app sends each submission to a small
Google Apps Script "Web App" endpoint, which appends a row to your sheet.
This avoids OAuth/service-account setup entirely.

---

## Part 1 — Set up the Google Sheet (5 minutes)

1. Go to [sheets.google.com](https://sheets.google.com) and create a new,
   blank spreadsheet. Name it something like **Impact Group Reports**.
2. In the sheet, click **Extensions → Apps Script**.
3. Delete any starter code in the editor.
4. Open `google-apps-script/Code.gs` from this project, copy its entire
   contents, and paste it into the Apps Script editor.
5. Near the top of the script, change this line to your own secret password:
   ```js
   const SHARED_SECRET = "CHANGE-THIS-TO-A-SECRET-PASSWORD";
   ```
   This stops random people on the internet from writing to your sheet.
6. Click **Deploy → New deployment**.
   - Click the gear icon next to "Select type" and choose **Web app**.
   - Description: anything, e.g. "Report receiver"
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**.
7. Google will ask you to authorize the script (it's yours, so this is
   safe) — click through **Authorize access**, pick your account, click
   **Advanced → Go to (project name) → Allow**.
8. Copy the **Web app URL** shown after deployment. It looks like:
   `https://script.google.com/macros/s/AKfycby.../exec`

Keep this URL and the password from step 5 — you'll need both next.

> Re-deploying: if you ever edit `Code.gs` again, use **Deploy → Manage
> deployments → Edit (pencil) → New version → Deploy** so the live URL
> picks up your changes.

---

## Part 2 — Configure the app

Copy `.env.example` to `.env.local` and fill in the two values from Part 1:

```bash
cp .env.example .env.local
```

```
SHEET_WEBHOOK_URL=https://script.google.com/macros/s/AKfycby.../exec
SHEET_WEBHOOK_SECRET=the-same-password-you-set-in-Code.gs
```

---

## Part 3 — Run it locally (optional)

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, submit a test report, and check that a new
row appears in your Google Sheet.

---

## Part 4 — Deploy to Vercel

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Before deploying, open **Environment Variables** and add the same two
   values from your `.env.local`:
   - `SHEET_WEBHOOK_URL`
   - `SHEET_WEBHOOK_SECRET`
4. Click **Deploy**.

That's it — your leaders can now submit reports from the live Vercel URL,
and every submission lands as a new row in your Google Sheet.

---

## Updating the leader / member list

The "Leader's name" and "Name of member" dropdowns are driven by one file:
`app/roster.ts`. To add a leader, remove one, or change who's assigned to
whom, edit that file only — nothing else needs to change.

```ts
export const ROSTER: Leader[] = [
  {
    name: "Bro Tega",
    members: ["Bro Desmond Agbonkpolor", "Sis Nneka Goddy", /* ... */],
  },
  // add a new leader by adding a new object here
];
```

- The **member dropdown is empty and disabled** until a leader is picked,
  then shows only that leader's members.
- The server independently checks that the submitted member actually
  belongs to the submitted leader before writing to the sheet, so the
  roster can't be bypassed even if someone tampers with the request
  directly.
- After editing `roster.ts`, just redeploy to Vercel (or restart
  `npm run dev` locally) — no changes to Google Sheets or Apps Script are
  needed for roster updates.

---

## Weekly tracking

Leaders don't pick a week — the app stamps each submission with the
current ISO-8601 week (Monday–Sunday) automatically, computed on the
server at the moment of submission. In the sheet this shows up as two
extra columns:

- **Week** — human-readable, e.g. `Jun 15 – Jun 21, 2026`
- **Week ID** — sortable/filterable, e.g. `2026-W25`

Multiple reports for the same member in the same week are all allowed
and all kept — nothing is overwritten or deduplicated. Use **Week ID** in
a pivot table or filter view in the sheet to see all reports for a given
week at a glance.

---

## Project structure

```
app/
  page.tsx                 → the report form (UI)
  roster.ts                → leader → member assignments (edit this to update names)
  api/submit-report/route.ts → forwards submissions to Google Sheets, stamps the week
  layout.tsx, globals.css  → fonts, theme, animations
google-apps-script/
  Code.gs                  → paste this into Google Apps Script
.env.example               → template for required environment variables
```

## Customizing

- **Colors / fonts**: edit the CSS variables at the top of `app/globals.css`.
- **Form fields**: edit `app/page.tsx` (the `Field` blocks) and update
  `app/api/submit-report/route.ts` and `google-apps-script/Code.gs` to
  match any new fields.
- **Sheet name**: change `SHEET_NAME` in `Code.gs` if you'd like the tab
  called something other than "Reports".
