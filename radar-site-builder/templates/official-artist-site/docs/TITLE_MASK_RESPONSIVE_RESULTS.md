# Title-mask responsive sweep — results

Re-run of the responsive sweep for the masked page-head reveal added in PR #2.

This run extends the earlier sweep in three ways:

1. **Coverage** — the mask now also covers the **Media** and **Release detail**
   page heads, so those routes are measured instead of reported `n/a`.
2. **Widths** — **320px** is added (iPhone SE 1st gen / small Android), the
   narrowest width still in use. The sweep is now 8 widths, not 7.
3. **The multi-word case** — `/catalog/nobody-do-me-like-you` is measured
   explicitly. It is the longest title in the catalogue and the only one that
   wraps to a second line at narrow widths, which is the case a single-line
   probe cannot see.

Run against the production build (`npm run build` + `vite preview`), headless
Chromium, on `feature/radar-motion-layer`.

## 1. Title-mask geometry (the specific question)

`scripts/title-mask-probe.mjs` measures, per route × width, where the **drawn
glyph ink** actually lands versus the `overflow: hidden` mask's clip box.

Ink is measured with canvas `measureText().actualBoundingBoxAscent/Descent`,
not `Range.getBoundingClientRect()`. A Range over a text node returns the
font's em box (ascent + descent reserve) — a 44.8px face reports ~68px of
"ink" — which makes every title look clipped. The canvas metrics report the
drawn extents, which is the thing that can actually be shaved off.

The probe also records **how many visual lines** the title occupies, so a
wrapped title is visible in the report rather than silently averaged into one
line box.

| route | 320 | 360 | 390 | 430 | 768 | 1024 | 1280 | 1440 |
|---|---|---|---|---|---|---|---|---|
| `/` | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| `/catalog` | ok | ok | ok | ok | ok | ok | ok | ok |
| `/catalog/unshakable` | ok | ok | ok | ok | ok | ok | ok | ok |
| `/catalog/nobody-do-me-like-you` | ok | ok | ok | ok | ok | ok | ok | ok |
| `/press` | ok | ok | ok | ok | ok | ok | ok | ok |
| `/media` | ok | ok | ok | ok | ok | ok | ok | ok |
| `/artist` | ok | ok | ok | ok | ok | ok | ok | ok |

`n/a` = the route has no `PageTitle` (home only). **48 of 48 applicable cells
pass, 0 errors, 0 warnings.**

### The multi-word case

`/catalog/nobody-do-me-like-you` wraps to **2 lines** at 320, 360, 390 and 430,
and stays on one line from 768 up. Both lines sit fully inside the mask at
every width — the tightest vertical clearance is 5.89px at 320px. This is the
case the earlier single-line sweep could not have caught.

## 2. The clipping that was found earlier, and the fix

**Before the fix, 5 of 21 cells failed — all on `/artist`:**

| width | clip top | clip bottom |
|---|---|---|
| 430 | 1.50px | 0.58px |
| 768 | — | 1.20px |
| 1024 | — | 1.94px |
| 1280 | — | 2.67px |
| 1440 | — | 3.66px |

**Why only Artist.** The poster face is set at `line-height: 0.84`, so the line
box is shorter than the glyphs. Measured at 1440px: font-size 144px, line box
121px, but the ink runs 133px above the baseline and 18px below it. The mask
had `padding-block: 0.1em` (14.4px) — enough for the ascender, not for the
descender. "Chudy Almeida" is the only page title containing a descender
("y"); "Catalogue" and "Press" have none, which is why they passed at every
width.

**Fix** — `src/styles/motion-lumora.css`:

```css
.lum-title .lum-lines__mask {
  padding-block: 0.14em;   /* was 0.1em */
  margin-block: -0.14em;   /* was -0.1em */
}
```

0.14em clears the worst measured overflow (0.133em above, 0.125em below) with
margin. The negative margin is equal and opposite, so the mask's flow box and
the title's position are unchanged — only the clip box grows. No layout shift.

The fix is applied once, on the shared `.lum-title` rule, so every page head
that uses `PageTitle` inherits it — including Media and Release detail, which
were added after the fix and needed no separate adjustment.

## 3. Full responsive sweep (7 routes × 8 widths)

`scripts/responsive-check.mjs`, now 7 routes × 8 viewports.

```
Responsive check — 7 routes × 8 viewports + reduced-motion pass
errors: 0   warnings: 4
  [warn] mobile-430 /: small tap targets: A:Open channel
  [warn] mobile-390 /: small tap targets: A:Open channel
  [warn] mobile-360 /: small tap targets: A:Open channel
  [warn] mobile-320 /: small tap targets: A:Open channel
```

**0 errors across all 56 cells.** The four warnings are the same pre-existing
"Open channel" link under 30px on mobile — unrelated to the title masks and
not introduced by this change. It now also reports at 320px because that width
is newly covered.

Checks covered: no horizontal overflow, exactly one `h1`, real content
rendered, no console/request errors, mobile tap targets ≥ 30px, compact
release controls ≥ 44×44px, reveals settle, `prefers-reduced-motion` leaves
nothing hidden, mobile nav drawer opens.

### One transient failure, investigated

The first sweep run reported one error on `mobile-360 /media`: a failed request
to a `yt3.ggpht.com` channel-avatar URL. That URL is **not** in the source —
it is fetched by the YouTube embed. Requested directly it returns **200 on
three consecutive attempts**, and the re-run was clean. It was a transient
third-party failure, not a broken asset, and nothing in the site was changed
for it.

## 4. Regression suites

| suite | result |
|---|---|
| `npm test` | 51/51 pass |
| `node scripts/motion-check.mjs` | 64/64 pass |
| `npm run build` | passes (71 modules, 2.50s) |

`motion-check.mjs` now asserts the masked reveal on all six page heads
(Catalogue, Artist, Press, **Media**, **Unshakable**, **Nobody Do Me Like
You**) rather than the original three — 24 extra checks.

## 5. Harness changes worth noting

- `responsive-check.mjs` and `title-mask-probe.mjs` both pointed at
  `/catalog/iember-joy`, which is **not a release in the catalogue** — the
  route rendered the "No release here" state, so the release-detail page head
  was never actually measured. Both now use real ids (`/catalog/unshakable`
  and `/catalog/nobody-do-me-like-you`).
- `responsive-check.mjs` aborted before writing its report because a
  pre-existing interaction block targets `.editorial-work__list`, which is not
  present in the home page DOM. That block is guarded: it is skipped when the
  selector is absent instead of throwing. This is a harness fix, not a site
  fix — the site was never broken by it.

## Reproduce

```bash
npm run build
npx vite preview --port 4173 &
node scripts/title-mask-probe.mjs     # title geometry, 7 routes × 8 widths
node scripts/responsive-check.mjs     # full sweep, 7 routes × 8 widths
```

Reports: `docs/visual-parity/title-mask/report.json`,
`docs/visual-parity/chudy/report.json`. Screenshots alongside each.

## Not checked

Real devices (Safari/iOS, Firefox), screen readers, and any live deployment.
Verification is headless Chromium only.
