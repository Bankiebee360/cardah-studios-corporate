# CARDAH STUDIOS V17 — All 12 Projects / Clear Mobile Navigation

## What changed
- All 12 project records, 12 dedicated case-study pages, and 52 newly-added project images verified (15 Contemporary Living, 10 Giovanny, 15 The Edit, 12 Opeyemi).
- Explicit NEW IN THE PORTFOLIO section with 4 real thumbnail links that work without JavaScript.
- Mobile `SELECT A PROJECT — ALL 12` native dropdown, with Previous/Next and the cinematic stacked card retained.
- Updated project counter and filter count. Visible `V17` stamp beside total count to verify deployment.
- Data script URL `assets/projects-data.js?v=17` prevents stale browser cache for that script.
- Existing features, project pages, galleries, animations and 3D hero retained.

## Cloudflare deployment checklist
1. This is a complete static website ZIP. Extract it first. Do NOT upload the ZIP itself as a website file.
2. Deploy the **contents** of the extracted folder (index.html, assets/, projects/, and other root files) to the same Cloudflare site/repository/source that controls the public URL.
3. Confirm the deployment succeeded and is live on the correct Worker. If using GitHub/Wrangler, ensure updated root `index.html` AND `assets/projects-data.js` and `projects/` are deployed.
4. Refresh at https://boluafolabi-portfolio.boluafolabi360.workers.dev/?v=17 (or clear browser cache). Navigate to Projects.
5. Look for `12 PROJECTS · V17` and new portfolio thumbnails. If it still says `08 PROJECTS`, the old site is still deployed; don't repeatedly download the same ZIP. Check the Worker deployment/build root instead.
6. On mobile, verify dropdown, previous/next 01/12, and direct links to 4 new projects.

## Source validation
Actual user-uploaded images are packaged, without AI-generated replacements. The data is in `assets/projects-data.js` and individual page files are under `projects/`.
