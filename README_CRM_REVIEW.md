# Corporate website CRM review

The Start a Project form submits to the corporate Worker at `/api/enquiry`. With CRM intake enabled, the Worker signs and forwards the enquiry to CARDAH CMS before sending it to Google Apps Script. The website displays its existing acknowledgement message after both steps succeed.

The form reuses its submission ID when the same payload is retried on the page. The CMS also detects matching content submitted under another ID within 15 minutes. Apps Script uses the CMS's returned reference to reuse the existing Sheets row. Two appended timestamp columns track the staff notification and customer acknowledgement for CRM enquiries. Follow-up drafts remain in the CMS communication approval workflow. Calendar invitations still require approval in the sheet.

## Isolated review

Use Node 22 or later. Install dependencies in this repository and the CMS's `cardah-cms-phase1` directory from the `phase11-dashboard-design` branch. Install Playwright's Chromium once with `npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a local Chromium executable.

```sh
npm test
CARDAH_CMS_DIR=/path/to/cardah-cms-phase1 npm run test:review
```

The browser review starts local corporate and CMS Workers, applies the CMS migrations to a new local D1 database, creates an isolated organization and a signing key, and runs the Apps Script source against local Sheets, mail and Calendar test doubles. It injects an acknowledgement failure, retries through the form, and checks that the dashboard shows one lead, one Lagos follow-up date, one notification and one draft awaiting approval.

## Review environment configuration

The **Deploy corporate review Worker** GitHub Actions workflow validates and deploys the corporate review branch. Add its `CLOUDFLARE_REVIEW_API_TOKEN` repository Actions secret for the Cloudflare account that owns the review Worker. With a token available, rerun the latest workflow to create or update the Worker. Without the token, the workflow validates the deployment with a dry run.

The review Worker uses the `CMS_API` Cloudflare service binding to reach `cardah-cms-api-preview`. Requests through the binding use the same signed enquiry contract as the HTTPS endpoint.

1. Deploy the CMS with its preview-only GitHub workflow. It applies migration `0016_website_enquiries.sql` and prepares the preview API's signing master key. Sign in to the CMS as a review organization owner or admin and issue a site key from Website manager.
2. Create a separate Apps Script review project and a distinct Google Calendar for the test. Add the updated `google-apps-script/Code.gs` and set these script properties before running `setup()`: `ENQUIRY_REVIEW_MODE=true`, `ENQUIRY_REVIEW_RECIPIENT` to the exact controlled test inbox, `REVIEW_CALENDAR_ID` to the review calendar's ID, and a fresh `SHARED_SECRET`. In review mode, `setup()` creates a separate spreadsheet and stores its ID as `REVIEW_SPREADSHEET_ID`. Deploy that review project as its own web app for the review Worker.
3. Deploy the separate `cardah-studios-corporate-review` Worker from `phase18-website-crm-review` using `npm run deploy:review`. For a Cloudflare Git build, use that branch and the same deploy command. The review config already points to the CMS preview and enables review mode. On that Worker, set `GAS_WEBAPP_URL` to the review web app, `CARDAH_SHARED_SECRET` to the review script's secret, and `ENQUIRY_REVIEW_RECIPIENT` to the same test inbox used in Apps Script. Store the CMS site credentials as `CMS_ENQUIRY_KEY_ID` and `CMS_ENQUIRY_SECRET`.
4. Submit a test enquiry using that inbox and retry it. Check the stored reference, the email acknowledgement, and the draft in the CMS dashboard. Approve the consultation in the review spreadsheet and verify the event and invitation in the review calendar. Leave Gmail OAuth for the final integration review.

The review Worker checks that it is connected to Apps Script in review mode before sending an enquiry. Review mode restricts both enquiry and appointment messages to the configured test inbox. It rejects reuse of the script's configured production spreadsheet ID and the default calendar, and skips approval rows for other recipients.

An unavailable CMS returns a temporary failure before Sheets or mail are called. If Apps Script fails after the CRM has accepted an enquiry, the website prompts the user to retry. The retained CRM lead remains available to staff. Apps Script skips mail with an existing delivery timestamp. A failure between Google accepting a message and Sheets saving its timestamp can cause a duplicate acknowledgement on retry.
