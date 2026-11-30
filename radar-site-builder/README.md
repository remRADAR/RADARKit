# RADAR Site Builder

This directory is the reusable RADAR artist-site builder seed for RADARKit. It contains the verified official artist-site template as a complete, independently buildable React/Vite project under `templates/official-artist-site/`.

The template snapshot is based on the Chudy Almeida site because that build is the verified evidence base for the RADAR artist-site engine. It preserves the same route structure, content model, responsive behavior, motion system, asset-approval documentation, media facades, and EPK generation used by the current site. Future artist sites should copy this template and replace artist-specific content, assets, theme values, links, and section configuration without rewriting the shared layout system.

## Template source

| Field | Value |
|---|---|
| Source repository | `remRADAR/chudyalmeida` |
| Source commit | `8985ef4a39693d2e6f52a7974e68a9f194066105` (`fix: sync lockfile for three`) |
| Framework | React 18 + Vite 6 |
| Routes | `/`, `/catalog`, `/catalog/:id`, `/press`, `/media`, `/artist` |
| Build output | `dist/` |

## Build and validate

```bash
cd templates/official-artist-site
npm ci
npm test
npm run build
npm run check:responsive
```

The source snapshot includes the route manifest at `public/manus-routes.json`, the SPA fallback at `public/_redirects`, and the original CI/responsive acceptance scripts. Generated `node_modules/` and `dist/` directories are intentionally not stored in RADARKit.

## Reuse rules

Treat `templates/official-artist-site/src/components`, `src/lib`, `src/motion`, and the shared styles as the template layer. Replace the artist-specific modules in `src/content`, the artwork/media files, and artist-specific CSS values only when creating a new site. Keep the route manifest, accessibility structure, reduced-motion behavior, responsive checks, content-integrity tests, and asset-licensing records synchronized with each derivative build.
