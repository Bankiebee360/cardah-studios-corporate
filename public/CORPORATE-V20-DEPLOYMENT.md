# CARDAH STUDIOS — Corporate V20

Independent Cloudflare Workers static website. Deploy this folder to a **new** Worker named `cardah-studios-corporate`. Do not overwrite the portfolio Worker.

## Pages
- `index.html`: new cinematic corporate homepage
- `studio.html`: redesigned studio page
- `services.html`: redesigned expertise page
- `projects.html`: preserved original 12-project stacked interactive experience
- `projects/*.html`: original project case studies and galleries
- `start-project.html`: existing project inquiry page (verify delivery configuration before production)

## Important checks before public launch
1. Confirm the contact form destination actually receives inquiries.
2. Check all projects and galleries on mobile and desktop.
3. Replace any outdated portfolio canonical / sitemap / social metadata with the new Worker URL once assigned.
4. Confirm business service descriptions and any project details before publication.
5. Test deployment under a new Cloudflare Worker only; do not overwrite the portfolio.

## Quick deployment from this extracted folder
`npx wrangler deploy --name cardah-studios-corporate --assets .`

Use your existing Cloudflare login. The suggested Worker name is subject to availability.
