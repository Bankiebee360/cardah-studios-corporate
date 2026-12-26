# CARDAH portfolio publishing

The publisher keeps the current corporate website design and generates the complete portfolio update from one validated project manifest and WebP images.

## Local use (review branch only)

1. Copy the example `hotel-courenne.json` as a manifest for the new project.
2. Set a unique lowercase slug, title, category, service, description, case study sections and media labels/alt text. Supported categories: architecture, interior, commercial, branding, digital.
3. Place the images in `public/assets/<slug>-1.webp`, etc. Use the intended visual orientation and actual width/height. The first image is the cover.
4. Run `node scripts/publish-project.mjs portfolio/<slug>.json`. It updates the homepage (when featured), archive, legacy project catalog, case study HTML and XML sitemap.
5. Review the files, commit to a feature branch and merge only after approval. The website uses its existing Cloudflare deployment workflow.

The generator replaces only its own managed portfolio cards, guards legacy project slugs, escapes project text, preserves the existing design, and recalculates archive counts from the cards. The manifest is public portfolio content: never put credentials or confidential information in it.

The private CMS publishing integration uses the same generator to create review PRs; CMS deployment and scoped credentials are separate steps.
