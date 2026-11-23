# CARDAH STUDIOS — V30 COMPLETE CORPORATE WEBSITE

## What was refined
- A visible START A PROJECT link in the opening hero, plus a distinct header CTA.
- Menu redesigned as a real button with hamburger/close icon and dropdown navigation at desktop and mobile sizes.
- Official studio logo enlarged modestly and strictly contained across mobile, desktop, landscape, project details and the inquiry form.
- All 12 project galleries preserved; older personal-style project header branding updated to CARDAH STUDIOS.
- Project-detail headers now include clear project inquiry links without removing their All Projects navigation.
- Start a Project form now includes construction, delivery, site supervision and renovation as services.
- Missing dimensions added to images to reduce layout shifts; non-critical HTML images lazy-load.
- Unique page metadata and cache-busted styles on corporate pages; navigation accessibility improved.
- All legacy gallery enquiry links now lead to the working Start a Project page.
- Sitemap and robots.txt created for the separate corporate hostname.
- No decorative emoji characters were added.

## Cloudflare upload
Upload THIS entire folder's contents / this ZIP as a new deployment to the separate corporate Worker:
https://cardah-studios-corporate.boluafolabi360.workers.dev/
The original personal portfolio remains a separate site and was not modified.

## Quality and release notes
- Run `python scripts/site-audit.py` to check asset links and the twelve project datasets.
- Review homepage at 320, 375/390, 768, 1024 and 1440 px widths and on phone landscape.
- Check logo bounds, menu opening, CTA navigation, project filters, swipe galleries and project enquiry form.
- Project enquiries are sent *only after visitors choose* their email or WhatsApp app; the website does not accept or store form submissions on a server.
- Configure the real email/WhatsApp in `start-project.html` before public launch, if those provided contacts change.
- Analytics, domain/email, Google Search Console and actual browser/device testing require owner-side setup.
- The complete package is ready for upload; live-site verification remains to be done after deployment.
