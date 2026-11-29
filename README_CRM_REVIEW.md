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

1. Apply migration `0016_website_enquiries.sql` in the isolated CMS review database. Set its `WEBSITE_ENQUIRY_MASTER_KEY` Worker secret and issue a site key from the CMS Website manager.
2. Publish the updated `google-apps-script/Code.gs` to a separate review Apps Script project with a review sheet and controlled test recipients before enabling the review Worker. The updated script recognizes a `crm_reference` and returns the corresponding `CS-…` reference.
3. Configure a distinct corporate review Worker, with its own `GAS_WEBAPP_URL` and `CARDAH_SHARED_SECRET`. Set `CMS_URL` to the CMS review Worker or dashboard origin. Store `CMS_ENQUIRY_KEY_ID` and `CMS_ENQUIRY_SECRET` in the corporate review Worker's secret store. Enable forwarding by setting `CMS_ENQUIRY_ENABLED=true`.
4. Verify the public form, Google review sheet, and private CMS dashboard together before any rollout. Leave Gmail OAuth for the final integration review.

An unavailable CMS returns a temporary failure before Sheets or mail are called. If Apps Script fails after the CRM has accepted an enquiry, the website prompts the user to retry. The retained CRM lead remains available to staff. Apps Script skips mail with an existing delivery timestamp. A failure between Google accepting a message and Sheets saving its timestamp can cause a duplicate acknowledgement on retry.
