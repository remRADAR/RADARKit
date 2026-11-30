# Chudy Almeida — Website Engine Reference

> **Status: reference specification only.** The RADAR Website Builder does **not**
> exist yet. This document records what a completed, verified artist website
> proved, so the engine can be built from evidence rather than guesswork.

**Source implementation:** `remRADAR/chudyalmeida`, branch
`feature/radar-master-build-finalize` (2 commits, 45 files, +1421/−49).
**Full specification:** `docs/RADARKIT_WEBSITE_ENGINE_REFERENCE.md` in that
repository.

---

## 1. What this reference is

Chudy Almeida is the first artist website built to the RADAR MASTER BUILD
standard. It is a six-route React/Vite static site with a structured content
layer, a 26-test content-integrity suite, and a generated EPK.

It is **not** a template. It is the evidence base for the engine.

## 2. Proven implementation

| Capability | Status |
|---|---|
| Six-route artist site (home, catalogue, release detail, press, media, artist) | **built and verified** |
| Structured content modules with verification states | **built and verified** |
| Asset registry with pending/cleared resolution | **built and verified** |
| RADARSite token system + 3-variable artist theme | **built and verified** |
| Responsive at 360–1440 px, 6 routes × 7 widths | **verified in Chromium** |
| Content-integrity test suite (26 tests) | **passing** |
| EPK generation from the same content modules | **working** |
| Click-to-load media facades | **built and verified** |
| Reduced-motion and focus-visible support | **built** |

## 3. Proposed reusable abstraction

| Layer | Becomes |
|---|---|
| `content/*` shapes | engine schemas (`Artist`, `Release`, `PressItem`, `MediaItem`, `Asset`) |
| `lib/catalog.js` | shared sort/filter/stats module |
| `lib/artwork.js` | **asset approval service** — the core engine idea |
| `tokens.css` | shared design system, unmodified |
| 3-variable theme | per-artist theme config |
| `Header`/`Footer`/`ReleaseRow`/`ArtworkPlate`/`MediaEmbed` | generic builder components |
| `Home.jsx` section order | page template configuration |
| `build-epk.mjs` | EPK generator with slots |

## 4. Future RADARMe integration

Not implemented. Will require: an authenticated artist-record endpoint, an asset
upload endpoint that writes `permission`/`approved`, a publish trigger that runs
the build plus the acceptance gate, and a way to surface outstanding content
requirements back to the artist.

## 5. Features not yet implemented

- The Website Builder itself.
- Any real cover or portrait rendering (the "cleared" branch is untested).
- Multi-provider video (YouTube only).
- i18n, analytics, consent.
- Automated accessibility audit (axe) and Lighthouse budgets.
- On-demand EPK endpoint.

## 6. The five rules this build proved

1. **Never ship another artist's asset.** The baseline shipped 17 images that
   were byte-identical to a different artist's project. Hash-check every file
   against every other artist's registry at build time.
2. **Never render a broken image.** A designed plate beats a 404.
3. **Never build a control that does nothing.** If there is no audio, link out.
4. **Never let a green test suite stand in for a browser check.** The baseline
   passed 19/19 while shipping 17 foreign images.
5. **Never invent a destination.** The Amazon link pointed at Apple Music; the
   correct fix was deletion, not a guess.

## 7. Where to read more

| Document | Location |
|---|---|
| Engine reference (full) | `chudyalmeida/docs/RADARKIT_WEBSITE_ENGINE_REFERENCE.md` |
| Architecture | `chudyalmeida/docs/WEBSITE_ARCHITECTURE.md` |
| Design system | `chudyalmeida/docs/DESIGN_SYSTEM.md` |
| Component registry | `chudyalmeida/docs/COMPONENT_REGISTRY.md` |
| Content schema | `chudyalmeida/docs/CONTENT_AND_ASSET_SCHEMA.md` |
| Test report | `chudyalmeida/docs/TEST_AND_ACCEPTANCE_REPORT.md` |
