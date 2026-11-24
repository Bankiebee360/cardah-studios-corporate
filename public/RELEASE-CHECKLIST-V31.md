# CARDAH STUDIOS — V31 consolidated release

## Included
- V30 full corporate refresh: slightly enlarged bounded studio logo, START A PROJECT in the header and hero, styled Menu button, project detail navigation, enquiry links, all 12 projects, accessibility and orientation fixes.
- V31 brand favicon and iOS home-screen icon derived from the actual CARDAH STUDIOS logo.
- Versioned corporate assets to refresh browser cache.
- Complete site audit script and consolidated launch checklist.

## Before launch
1. Upload the *contents* of this ZIP to the separate corporate Cloudflare Worker, not the original personal portfolio Worker.
2. Confirm the company email and WhatsApp number in start-project.html are correct. Enquiries open the visitor's email/WhatsApp app; no backend stores submissions.
3. Test the hero and logo in iPhone portrait/landscape, small phone width, tablet and desktop; check Menu, project swipe gallery and Start a Project.
4. Check all 12 project pages, their images and the return-to-projects links.
5. Verify HTTPS, metadata, robots.txt and sitemap.xml after publishing.

## Optional owner decisions after launch
- Custom domain and branded business email.
- Analytics and Search Console connection.
- If desired, a secure enquiry submission backend and spam protection, replacing the current email/WhatsApp handoff.
- Content approval of project titles, services, contact details and imagery.

## Audit scope
Static link/asset validation is performed by scripts/site-audit.py. It does not guarantee visual behavior on every browser or live form delivery.
