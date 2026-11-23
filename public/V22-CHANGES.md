# CARDAH STUDIOS Corporate V22 — focused correction

- Removed the “EXPLORE OUR WORK” button from the corporate homepage hero. It is **not** replaced by a link or another button.
- Retained the V20/V21 corporate visual design, cinematic motion, 12 projects, original stacked work gallery, and media assets.
- Updated old personal-portfolio headings within the local Projects page to CARDAH STUDIOS corporate language.
- Updated project detail back-links to the local corporate Projects archive instead of the homepage or personal portfolio framing.
- Renamed the start-project back link to 'BACK TO CARDAH STUDIOS'.
- Keep this deployed on the separate `cardah-studios-corporate` Cloudflare Worker; do not overwrite the original portfolio Worker.
- After deployment, hard-refresh the page / clear Cloudflare cache if the old button remains due to cached HTML.
