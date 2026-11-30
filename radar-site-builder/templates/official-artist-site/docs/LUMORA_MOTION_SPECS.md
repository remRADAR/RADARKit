# Lumora Motion Specification — extracted table

**Source:** the Lumora design prompt (getlayers.ai), read in full from
`https://docs.google.com/document/d/18zODH9bxrWlilLO6rXseDlXFfwMIWYWqRaz-Wg-yGs8`.

**Scope, in the prompt's own words:** *"We want this to just influence the
animation css (scroll, flow and interaction of the portal)"*.

Every value below is transcribed from the document. Nothing is interpolated or
invented. Where the prompt gives a spring **and** an approximate curve, both are
listed and the curve is marked as the prompt's own approximation (`≈`).

---

## 1. Spring configs — `{ tension, friction }`

The prompt's integrator: mass = 1, `accel = tension*(target - x) - friction*v`,
`dt ≈ 1/60`, settle when `|target-x| < 0.001 && |v| < 0.001`.

| # | Element | Tension | Friction | Motion described in the prompt |
|---|---|---|---|---|
| 1 | Header entrance | 210 | 26 | `opacity 0→1, translateY(-14px→0)`, delay 150ms after ready |
| 2 | Hovers — logo / menu / badges / pills | 320 | 18 | `scale 1→1.04` |
| 3 | Nav-item & link lifts | 320 | 22 | `translateY(0→-2px)` + `opacity .8→1` |
| 4 | Social icon | 320 | 16 | `scale 1→1.18` |
| 5 | Partner name | 320 | 20 | `translateY(0→-2px)`, `opacity .7→1` |
| 6 | CreateBand tile | 300 | 18 | `scale 1→1.03` |
| 7 | Services row fill | 240 | 26 | background `rgba(241,240,238,0→1)`, padding-left `1.5rem→2rem`, padding-right `1.5rem→1.25rem` |
| 8 | Services arrow badge | 300 | 18 | `translateX 0→5px` (triggered by the row) |
| 9 | Portfolio card | 260 | 22 | `translateY(0→-8px) scale(1→1.012)` |
| 10 | Portfolio arrow badge | 280 | 18 | `rotate 0→45deg, scale 1→1.08` (triggered by the whole card) |
| 11 | Portfolio card reveal | 180 | 26 | `translateY(48px)`, delay `index*90ms` |
| 12 | CreateBand / partners / heroCard / stats-item reveal | 200 | 24 | `translateY(28px)` / `14px` / `16px + scale(.96→1)` / `20px` |
| 13 | Stats panel reveal | 180 | 26 | `translateY(40px) scale(.99→1)` |
| 14 | Hero card carousel swap | 300 | 28 | outgoing `translateY(±14px)` + fade; incoming `translateY(−14px)→0` |
| 15 | Hero watermark | 120 | 30 | `opacity 0→0.4, translateY(20px→0)`, delay 300ms |
| 16 | Loader exit slide | 220 | 30 | `translateY(0%)→translateY(-100%)` |
| 17 | Loader content fade | 260 | 26 | `opacity 1→0, translateY 0→-12px` |
| 18 | Nav overlay fade | 280 | 32 | open/close `opacity 0→1` |
| 19 | Request modal | 260 | 30 | panel `opacity 0→1` + `translateY(28px→0→18px)` |

## 2. Spring → curve approximations (the prompt's own `≈`)

| Spring | Curve | Duration | Prompt wording |
|---|---|---|---|
| 210 / 26 | `cubic-bezier(.22,1,.36,1)` | ~0.7s | "≈ … ~0.7s" |
| 200 / 24 and 180 / 26 | `cubic-bezier(.16,1,.3,1)` | ~0.8s | "≈ … ~0.8s" |
| 320 / 18 (hovers) | `cubic-bezier(.2,.8,.2,1)` | ~0.35s | "snappy ~0.35s" |

## 3. Easing curves and durations

| Motion | Easing | Duration | Notes |
|---|---|---|---|
| Line reveal | `easeOutCubic` ≈ `cubic-bezier(0.215,0.61,0.355,1)` | 900ms | inner span `Y 100%→0%`, `opacity 0→1`, inside `overflow:hidden` |
| Word reveal (About) | `easeOutQuart` ≈ `cubic-bezier(0.165,0.84,0.44,1)` | 700ms | `translateY(24px→0)` + `opacity 0→1` |
| Loader count 0→100 | `easeInOutCubic` — `t<.5 ? 4t³ : 1-((-2t+2)³)/2` | `FILL_MS = 1300ms` | `progress = round(ease(t)*100)`, zero-padded to 3 digits |
| Loader progress bar width | `ease-out` | `.1s` | `transition:width .1s ease-out` |
| Carousel dots | — | `.3s` | `transition:all .3s` |
| Nav overlay items | `ease-out` | `.5s` | `transition:all .5s ease-out` |
| Nav overlay label colour | — | `.3s` | `transition .3s` |
| Clock tick | — | 1000ms | updates every 1s |
| Stats count-up throttle | — | ~30ms | "Throttle ~30ms" |
| `scrollTo(id)` | native `behavior:'smooth'` | disable 50ms, re-enable 100ms | — |
| Modal form reset | — | ~300ms | "Reset the form ~300ms after the modal closes" |

## 4. Staggers

| Motion | Stagger | Prompt wording |
|---|---|---|
| Hero H1 lines | 120ms | `lineStagger 120ms` |
| Footer CTA lines | 100ms | `lineStagger 100ms` |
| About words | 35ms | `wordStagger 35ms` |
| CreateBand tiles | `index*120ms` | — |
| Portfolio cards | `index*90ms` | — |
| Services rows | `index*80ms` | — |
| Stats items | `index*90ms` | — |
| Nav overlay items | `index*45 + 80ms` | `transition-delay:<index*45 + 80>ms` |

## 5. Entrance delays after the loader reports `ready`

| Element | Delay |
|---|---|
| Header | 150ms |
| Hero eyebrow | 200ms |
| Hero H1 | 250ms |
| Hero watermark | 300ms |
| Hero card | 400ms |
| Partners | 550ms |
| Rating row | 650ms |
| CTA row | 750ms |
| Status bar | 900ms |

## 6. Scroll-driven parameters

| Effect | Parameters |
|---|---|
| Stats count-up | start `"top bottom"` → end `"center center"`; value `round(progress*target)`; throttle ~30ms |
| LiquidReveal brush | `brushRadius 143`, `decay 0.016`, dpr `min(dpr,2)`, fadeFrames `120`, idle fade ramp `+idle*0.004` capped `0.5`, gradient stops `1 / 0.82 / 0` at `0 / 0.55 / 1`, step `max(radius*0.3,1)`, max interp points `60` |
| Smooth scroll | Lenis, `smoothWheel: true`, manual rAF loop, `window.scrollTo(0,0)` on load |

## 7. Reduced motion

The prompt states: `@media (prefers-reduced-motion: reduce){ *{ animation:none !important; transition:none !important } }`
and, for the LiquidReveal, "skip the canvas entirely, leave only the static base image".

---

## How this table is installed in chudyalmeida

| Table section | Where it lives |
|---|---|
| §1 springs | `src/motion/spec.js` → `SPRINGS` |
| §2 approximations | `src/motion/spec.js` → `SPRING_CURVES`; `src/styles/motion-lumora.css` → `--lum-curve-*` |
| §3 easings/durations | `src/motion/spec.js` → `EASINGS`, `DURATIONS`; `src/motion/spring.js` → `easeInOutCubic`, `easeOutCubic`, `easeOutQuart`, `cubicBezier` |
| §4 staggers | `src/motion/spec.js` → `STAGGERS`; `--lum-stagger-*` |
| §5 delays | `src/motion/spec.js` → `ENTRANCE_DELAYS`; `--lum-delay-*` |
| §6 scroll | `src/motion/spec.js` → `SCROLL`; `src/motion/hooks.js` → `useCountUp` |
| §7 reduced motion | `src/styles/motion-lumora.css` → the `prefers-reduced-motion` block |

**Adaptation rule.** The prompt's colours, type and layout are **not** imported.
The motion layer reads RADARSite tokens (`--ink`, `--bone`, `--gold`,
`--gold-bright`, `--gold-faint`, `--font-mono`) and the artist override in
`src/styles/chudy.css`, per `docs/DESIGN_SYSTEM.md` §1 and §7.

---

## Where each spec is applied

The table above is the vocabulary. This is the mapping from a prompt effect to
the surface on this site that now uses it. Where the prompt's element has no
direct equivalent, the closest analogue is named and the substitution is stated
rather than implied.

| Prompt effect | Spec used | Applied to | Note |
|---|---|---|---|
| Line reveal (masked) | 900ms `cubic-bezier(0.215,0.61,0.355,1)` | `.page-head__title` on Catalogue, Artist, Press, Media, Release detail | Single line, so stagger 0. Implemented as a CSS animation with `both`, not a hook — a page head is always above the fold and must never depend on JS to become visible. |
| Service row fill | spring `240/26` | Catalogue release rows (`li.rel`) | The prompt's row fills and shifts its padding. The **end state** is the site's own: `rgba(255,255,255,.028)` and the 1rem padding the old `.rel:hover` used. Only the movement is borrowed. |
| Portfolio card lift | spring `260/22` | Press items (`article.press-item`) | The site's own −4px lift, spring-driven instead of a fixed 520ms transition. |
| Word reveal | 700ms `cubic-bezier(0.165,0.84,0.44,1)`, 35ms stagger | Home intro statement | Already installed in the previous commit. |
| Stats count-up | `top bottom` → `center center`, 30ms throttle | Home catalogue band | Already installed. |
| Hover scale / lift | `320/18`, `320/22` | Wordmark, header nav | Already installed. |

### Two implementation constraints worth recording

1. **The press lift writes `translate`, not `transform`.** `animation.css`
   already runs a scroll-driven `editorial-card-in` entrance on `.press-item`
   that animates `transform`. A second rule writing `transform` would win or
   lose by source order, and the spring would be silently dead — which is
   exactly what the first attempt did. `translate` is an independent property
   and composes with `transform`, so the entrance and the hover both survive.
2. **The old CSS-transition hover is scoped away from spring rows.** `.rel` and
   `.press-item` had their own `:hover` transitions. Those are now
   `:not([data-spring])`, and `.rel[data-spring]` drops its transition
   entirely, so a CSS transition never fights the per-frame `--spring` value.

### Verification

| Check | Command | Result |
|---|---|---|
| Spec integrity + wiring invariants | `npm test` | 51/51 |
| Production build | `npm run build` | passes |
| Real browser behaviour | `node scripts/motion-check.mjs` (against `vite preview`) | 40/40 |

`scripts/motion-check.mjs` asserts, in Chromium: one `h1` per page, the title
inside an `overflow:hidden` mask, the line at rest and fully opaque after the
reveal, the legacy keyframe off, `--spring` reaching ~1 on hover and returning
to ~0 on leave, the row fill and padding actually changing, the press item
lifting, and every one of those resolving to the resting state under
`prefers-reduced-motion: reduce`.
