# CARDAH STUDIOS V7 — Next improvement pass

## Architect
Retained static-first Cloudflare-compatible site, local portfolio assets, progressive 3D and 11-tool animated marquee. No new backend or unverified integrations.

## Engineer
- Repaired **32 malformed image start tags** where a stray slash preceded width/height or decoding attributes.
- Added asynchronous image decoding where missing.
- Made main content focusable for keyboard skip navigation.
- Added reduced-motion safeguards for image zoom and smooth scrolling.
- Set video metadata preloading and inline mobile playback where applicable.
- Added preconnect to Google Fonts when referenced.

## Reviewer
- Run `python3 scripts/site-audit.py` to check local references and missing assets.
- JS syntax check should be run against all site scripts before deployment.
- External CDN availability, mobile GPU performance, email/WhatsApp delivery and Cloudflare deployment have **not** been end-to-end verified.
- Enquiry form still prepares an email/WhatsApp draft and does not independently submit to a backend.

## Optimizer
- Preserved lazy-loaded images, paused offscreen 3D and lightweight CSS logo motion from V6.
- Reduced decoding work on main thread by using `decoding=async` for HTML image elements.
- Avoided adding large new libraries or intrusive visual changes.

## Deployment
Preview and verify before replacing existing files; retain Cloudflare account configuration and any secrets.
