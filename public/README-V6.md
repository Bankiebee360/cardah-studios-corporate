# CARDAH STUDIOS V6 — Four-Agent Reliability & Performance Pass

This is the **complete static website**, built from `Cardah_Studios_V5_Floating_Tools.zip`. It preserves the existing brand, homepage 3D architectural experience, eight case studies, the tools page and the contact links. No new framework or backend is required.

## Quick preview

Extract the ZIP, open a terminal in the extracted folder and run:

```bash
python3 -m http.server 8080
```

Browse to `http://localhost:8080/` for the home page and `/tools.html` for the floating tools. A network connection is needed for the external Three.js module in the WebGL scene. The existing canvas fallback runs if that module cannot load.

## Site architecture

```text
Cloudflare static delivery (existing Pages/Workers configuration)
  ├── /index.html                Home, work gallery, contact entry points, interactive 3D house
  ├── /tools.html                Two original-colour tool marquees + accessible pause control
  ├── /projects/*.html           Eight editorial case studies with image/video assets
  ├── /404.html                  Not-found page
  ├── /assets/projects-data.js   Client-side catalogue of project cards and gallery views
  ├── /assets/hero-home-webgl.js  Lazy Three.js model, input, rendering and fallback
  ├── /assets/hero-home-animation.js   Existing canvas fallback
  ├── /assets/cardah-motion-control.js Tools pause/resume and reduced-motion support
  ├── /assets/*                  Local image, video, CSS and JS assets
  ├── /_headers                  Optional security/cache directives for compatible hosts
  ├── /robots.txt                Search crawler instructions
  └── /sitemap.xml               Page discovery
```

### Key architectural decisions

1. **Static-first:** No build step, new service or framework. Project content remains a versioned local JS asset; clients render gallery cards from that catalogue.
2. **Progressive 3D:** Three.js is loaded only near the architectural hero; its renderer stops when offscreen or in a background tab. Existing fallback rendering is preserved if Three.js cannot initialize.
3. **Animation as enhancement:** The software marquees retain their original colours and keep scrolling on supported systems; pause/resume persists for the same browser, and operating-system reduced-motion settings take precedence.
4. **Cloudflare-compatible deployment:** Keep the existing Cloudflare Workers route, domain and deployment settings. This ZIP does **not** contain a replacement Worker configuration or secrets.

## Changes by role

### Architect — system review

- Kept current static pages, local assets, catalogue-driven gallery and progressive WebGL structure.
- Identified high-cost 3D startup as the key performance hot spot and missing image assets as a reliability problem.
- Avoided framework migrations and unnecessary changes to the established visual design.

### Engineer — implementation

- Added `assets/cardah-motion-control.js` and an accessible pause/resume control on `tools.html`.
- Kept the existing two software marquee rows and original-colour icon artwork.
- Reworked 3D initialization to begin when the viewer approaches the hero, with the existing fallback retained.
- Removed three 0-byte image files and their corresponding missing-gallery entries (rather than inventing portfolio imagery).
- Added intrinsic bitmap width/height attributes across the HTML pages; corrected a duplicate `top` ID on the tools page and a duplicate attribute on a project page.

### Reviewer — issues found, status and risk

| Finding | Severity | Status |
| --- | --- | --- |
| Three zero-byte images referenced by galleries | Medium | Fixed by excluding missing images and updating gallery data |
| 3D WebGL scene rendered continuously out of view | Medium | Fixed: visible-frame scheduling; hidden tabs suspended |
| No user-visible marquee pause control | Medium | Fixed; keyboard-operable, persistent and reduced-motion aware |
| Many `<img>` tags lacked intrinsic sizes | Low/Medium | Fixed for physical local bitmaps; dynamically assigned modal image remains intentionally blank until opened |
| Duplicate `id="top"` on the tools page | Low | Fixed |
| External Three.js CDN is required for the WebGL version | Medium | Still an external dependency; existing canvas fallback remains |
| Site contact form has no configured submission endpoint | Medium | Not changed — contact email/WhatsApp remain available; validate before accepting public bookings |
| Some legacy CSS/JS layers overlap in responsibility | Low | Preserved to avoid risky changes in this incremental release |

### Optimizer — applied changes

- Three.js request deferred until near the architectural hero, avoiding an up-front library download when the hero is never viewed.
- WebGL rendering suspended when the tab is hidden or the model is outside the viewport.
- Mobile rendering throttled to ~30fps and device pixel ratio capped at 1.25; desktop cap reduced from 2.0 to 1.75.
- Mobile shadow map reduced from 2048² to 1024² for lower GPU cost.
- Offscreen marquee motion paused; browser-tab visibility and reduced-motion respected.
- Added `Permissions-Policy`, plus asset cache hints for hosts that support Cloudflare Pages `_headers` syntax. For Workers deployments, equivalent headers may need to be set by the Worker instead.
- Local images have explicit intrinsic dimensions to reduce layout shifting.

## Testing and scope

- Automated JavaScript syntax checks and local link/image-reference checks are included in `scripts/site-audit.py`.
- Desktop/mobile **isolated DOM rendering tests** at 1440px and 390px covered the homepage, tools, Atelier Workspace, and Jara Clothings pages; the tested pages produced no JS exceptions or horizontal overflow.
- The marquee pause/resume interaction and the reduced-motion variant were verified in Chromium. The isolated browser test substitutes inline assets because the current test environment blocks local HTTP navigation, so dynamically rendered homepage gallery images cannot be meaningfully network-tested there.
- **Not completed:** end-to-end test of a deployed Cloudflare Worker, live Three.js CDN loading, actual-device GPU/FPS profiling, contact-form submission, and every project-page interaction.

## Deploying safely

1. Back up the currently live project and original hosting settings.
2. Extract the ZIP and upload the site files with their folder structure intact. Do not delete or replace unrelated Cloudflare configuration, secrets or domain bindings.
3. Run `python3 scripts/site-audit.py` if Python 3 is available.
4. Preview locally and verify the home 3D model, galleries, tools page, mobile menu and contact links.
5. Publish using the **existing Cloudflare deployment method** for CARDAH STUDIOS, not the PRICEHUNT GitHub repository or its D1 backend.
6. Check the published website and be prepared to roll back if the CDN or contact link behaves differently.

## Content requiring the owner's attention

- Original assets `atelier-workspace-05.webp`, `jara-clothings-07.webp`, and `jara-clothings-20.webp` were empty in V5. Those views were omitted until actual image files can be supplied.
- The homepage's existing portfolio copy indicates that selected work/bookings may still be samples. Verify publication claims and project permissions before taking enquiries as confirmed bookings.
- If using Cloudflare Workers static assets, `_headers` behavior depends on the deployment configuration; confirm actual response headers on the live site.
