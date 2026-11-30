# Test and Acceptance Report — Chudy Almeida

**Branch:** `feature/radar-master-build-finalize`
**Date:** 2026-11-29
**Environment:** Node 20, Chromium (Playwright headless shell), Linux sandbox

Every result below was **executed in this run**. Nothing is reported as passed
on the strength of a build alone.

---

## 1. Build and code integrity

| Check | Command | Result |
|---|---|---|
| Dependency install | `npm ci` | **pass** |
| Content-integrity suite | `npm test` | **26 / 26 pass** |
| Production build | `npm run build` | **pass** — 66 modules, 2.3 s |
| Bundle size | — | app 61.3 kB (16.3 kB gzip), react 164.5 kB (53.8 kB gzip), css 91.7 kB (18.7 kB gzip) |
| EPK generation | `npm run epk` | **pass** — 136 kB PDF |

## 2. Content-integrity tests (26)

Baseline was 19. Seven were added to lock in this run's repairs:

| # | Test | Guards against |
|---|---|---|
| 1–15 | name spelling, casing, ordering, disjoint sets, unique ids, https + allow-listed hosts, profile coverage, unverified notes, chronology, no award/birth/booking claims, press notes, press order, video ids, placeholder portrait | pre-existing |
| 16 | `no asset from another artist is shipped in public/media` | the 17 foreign files |
| 17 | `no release references a cover file that does not exist` | the 6 broken covers |
| 18 | `every image path referenced by content exists on disk` | future 404s |
| 19 | `the sitemap lists each URL exactly once` | duplicate sitemap entries |
| 20 | `the favicon carries the artist monogram` | the stale "TT" |
| 21 | `no interactive control is a no-op transport` | fake play buttons |
| 22 | `the media archive does not mount every player eagerly` | eager iframes |

## 3. Browser verification

A Chromium sweep loaded **6 routes × 7 viewport widths** and asserted, per page:

- horizontal overflow ≤ 1 px,
- zero images with `naturalWidth === 0`,
- exactly one `<h1>`,
- body text > 200 characters,
- zero console errors and zero page errors,
- zero HTTP responses ≥ 400.

| Width | Result |
|---|---|
| 360 px | pass |
| 390 px | pass |
| 430 px | pass |
| 768 px | pass |
| 1024 px | pass |
| 1280 px | pass |
| 1440 px | pass |

**Overall: ALL VIEWPORTS PASS.**

Routes covered: `/`, `/catalog`, `/catalog/unshakable`, `/press`, `/media`,
`/artist`.

## 4. Visual review

Screenshots at 390 px and 1440 px were reviewed for each page. Defects found and
fixed during the review:

| Finding | Fix |
|---|---|
| Mobile hero was a ~400 px empty crop | pending-asset hero is now a shorter, bordered editorial plate |
| Release thumbnail clipped at its container | `.rel__thumb` constrained to a square |
| Press item had a large dead gap between label and story | stacked layout below 820 px |
| Platform icons were visually inconsistent | normalised to equal 2.6 rem circles |
| Plate said "ARTWORK PENDING" in body copy | replaced with the artist name; pending state is announced via `aria-label` only |

## 5. Functional checks

| Behaviour | Result |
|---|---|
| Desktop nav + active state | pass |
| Mobile drawer open/close, `Escape`, route-change close | pass |
| Catalogue filters (all / solo / collaborations / projects) | pass |
| Release detail route for every catalogue id | pass |
| Official outbound links present and https | pass (tested) |
| Media facade → iframe | pass |
| EPK download + view | pass (PDF generated) |
| Reduced-motion path | pass (reveal immediate, animations off) |

## 6. Not verified

- **Real devices.** All checks ran in headless Chromium. Safari/iOS and Firefox
  were not exercised.
- **Screen readers.** ARIA was reviewed by inspection, not with NVDA/VoiceOver.
- **Live deployment.** Nothing was deployed, so no production URL was tested.
- **Lighthouse.** Not run; bundle sizes are reported instead.
- **`scripts/responsive-check.mjs`.** This script is stale (it references removed
  selectors and a Teeroy release id) and was **not** used. The Chromium sweep
  above replaced it. The script should be rewritten before it is trusted again.

## 7. Evidence

Screenshots are produced by the sweep into `screenshots/` (git-ignored). The
committed evidence is this report plus the test suite, which is reproducible with
`npm test`.
