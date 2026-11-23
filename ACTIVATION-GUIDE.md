# CARDAH STUDIOS V33 — Activation guide

This package preserves the V32 corporate website and adds a Cloudflare Worker API plus Google Apps Script. **The system is not live until the steps below are completed.**

## 1. Google Apps Script (sign in as cardahstudios.office@gmail.com)
1. Open https://script.google.com/ and create a new project. Set project timezone to **Africa/Lagos** in Project Settings.
2. Paste `google-apps-script/Code.gs` into Code.gs. Save.
3. Under Project Settings > Script properties, create `SHARED_SECRET` with a long random secret (at least 32 characters). Keep it private.
4. Run `setup` once from the editor. Accept Google permissions for Sheets, Gmail, Calendar and scheduled triggers. This creates the project enquiry spreadsheet and 15-minute reminder trigger. Check Execution log for the spreadsheet URL.
5. Deploy > New deployment > Web app. Execute as **Me**; access **Anyone** (public endpoint, protected by the shared secret). Copy the deployed `/exec` URL. Never use the `/dev` URL.
6. If editing the Apps Script later, deploy a **new version** of the web app.

## 2. Cloudflare Worker
Use the same Cloudflare account as the existing corporate Worker. Deploy the **whole V33 folder** using Wrangler (requires a computer, Codespaces, or terminal; dashboard static-asset ZIP upload alone does not deploy the API Worker).

```bash
npm install
npx wrangler login
npx wrangler secret put GAS_WEBAPP_URL
npx wrangler secret put CARDAH_SHARED_SECRET
npx wrangler deploy
```

Paste the Apps Script `/exec` URL into `GAS_WEBAPP_URL`. Use the exact same random value for `CARDAH_SHARED_SECRET` and Apps Script `SHARED_SECRET`. Never put these secrets into HTML or public JavaScript.

**Important:** Cloudflare Worker secrets are attached to the deployed Worker; confirm your existing Worker name before deploying so you update only the corporate website, not the personal portfolio.

## 3. Test
1. Submit a test project using a second email address.
2. Confirm the enquiry appears in the Google Sheet, a notification arrives in the business Gmail inbox, and the test client receives an acknowledgement.
3. Check the sheet, then set `Status` to `APPROVED` on the test enquiry and use a future date/time. Wait up to 15 minutes for the scheduled job.
4. Verify the calendar event and invitation. For a reminder test use a date/time within the next hour.
5. Do not treat a submitted date as booked until you set `APPROVED`.

## Operational limitations
- Google Apps Script, Gmail, and Calendar have free-tier quotas and triggers run approximately every 15 minutes, not at exact minute precision.
- The backend does not yet have strong abuse protection. Before public launch add Cloudflare Turnstile or rate limiting/WAF to `/api/enquiry` and consider Google sending quotas.
- This is a lightweight small-business workflow, not a guaranteed high-volume transactional email service.
- The confirmation step uses a Google Sheet status field, not a public admin panel.
- For calendar events, time zone is fixed to West Africa Time (UTC+1).
- WhatsApp remains a separate manual channel; automated WhatsApp reminders are not included.
