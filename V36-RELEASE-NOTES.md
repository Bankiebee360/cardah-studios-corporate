# CARDAH STUDIOS V36 — Cinematic Refinement

Built from V35 without replacing existing Worker, form handlers, galleries or content.

Changes:
- Subtle scroll progress indicator and header scrolled state
- Smooth interactive feedback for navigation and project images
- Progressive section reveal only where existing `.fade` animation does not already apply
- Keyboard focus visibility and reduced-motion support
- Mobile-aware reduced motion intensity
- No new libraries or dependencies

**Deployment:** Commit the contents of this folder (not its parent folder) to the GitHub feature branch. Inspect the Worker configuration and preview before merging to `main`. Do not upload `.env` or secrets. Confirm project form, navigation, mobile and desktop before production.

This is a conservative first V36 enhancement, not a complete redesign. The Worker and existing integrations have not been executed against Cloudflare in this environment.
