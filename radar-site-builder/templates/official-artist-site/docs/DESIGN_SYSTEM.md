# Design System — Chudy Almeida

## 1. Token sources

Two layers, in this order:

1. **RADARSite base tokens** — `src/styles/tokens.css` defines the shared
   vocabulary (`--ink*`, `--bone*`, `--gold*`, spacing, radii, motion).
2. **Chudy direction override** — `src/styles/chudy.css` re-points the accent
   family to the artist's coral. It does **not** introduce a parallel system; it
   overrides three variables.

```css
/* chudy.css */
:root {
  --gold: #ff6b4a;          /* papaya coral — the artist signal colour */
  --gold-bright: #ff9b83;
  --gold-faint: rgba(255, 107, 74, 0.24);
}
```

Everything else (`--ink`, `--bone`, `--font-*`, `--ease-*`, `--dur-*`) is
inherited unchanged from the RADARSite base. This is the whole token mapping: a
new artist changes three values, not a stylesheet.

## 2. Colour system

| Token | Value | Use |
|---|---|---|
| `--ink` | `#08080a` | page ground |
| `--ink-raised` | `#0e0e10` | raised surface |
| `--ink-panel` | `#121214` | panels, plates |
| `--ink-line` | `rgba(255,255,255,.10)` | hairline rules |
| `--ink-line-strong` | `rgba(255,255,255,.20)` | emphasised rules |
| `--bone` | `#f2efe9` | primary text |
| `--bone-dim` | `#b6b1a8` | secondary text |
| `--bone-faint` | `#8a857d` | meta text |
| `--gold` | `#ff6b4a` | accent, active state, focus |
| `--gold-bright` | `#ff9b83` | hover accent |
| `--gold-faint` | `rgba(255,107,74,.24)` | accent wash |

Contrast: `--bone` on `--ink` is ~17:1; `--bone-faint` on `--ink` is ~5.4:1,
which clears AA for body text. `--gold` on `--ink` is ~5.9:1.

## 3. Typography

| Token | Family | Role |
|---|---|---|
| `--font-sans` | Space Grotesk | UI, body, hero name |
| `--font-display` | Instrument Serif | editorial display, section titles |
| `--font-poster` | Anton | poster-scale names, big numbers |
| `--font-mono` | JetBrains Mono | meta, labels, eyebrows |

All four are open-licensed (SIL OFL) and loaded from `src/styles/fonts-poster.css`
and `modern-pass.css`. No licensed font was replaced.

Scale is fluid: `clamp()` on every display size, so there is no breakpoint where
type jumps.

## 4. Layout rules

- Content width: `min(100%, 760px)` for the homepage composition; `wrap` for
  archive pages.
- Gutters: `1.1rem` mobile, `3rem` from 760 px.
- Rules: 1 px `--ink-line`; sections separated by rules rather than boxes.
- Radii: `0.6rem` controls, `1.1–1.65rem` panels, `999px` pills.

## 5. Responsive breakpoints

| Breakpoint | Intent |
|---|---|
| `< 520px` | phone: left-aligned body copy, relaxed hero tracking |
| `< 760px` | single-column archive rows |
| `≥ 760px` | desktop row grid, wider gutters |
| `≥ 820px` | four-column press grid |
| `≥ 1024px` | full editorial composition |

Verified at 360, 390, 430, 768, 1024, 1280, 1440.

## 6. Component styles

- **Release plate** (`.release-visual`) — square, `--ink-panel` ground, coral
  radial wash, poster title, mono meta. `[data-artwork='pending']` is the only
  state shipped today.
- **Playable artwork** (`.playable-art`) — wraps the plate; adds a play affordance
  only when a verified video exists.
- **Video facade** (`.player--facade`) — poster + play + label; becomes an iframe
  on click.
- **Buttons** (`.btn`, `.btn--ghost`, `.btn--sm`) — 1 px border, mono label.
- **Badges** (`.badge`, `.badge--gold`, `.badge--warn`) — verification states.

## 7. Motion tokens

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 180 ms | hover, colour |
| `--dur` | 320 ms | transform, reveal |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | all entrances |

Rules:

- Every animation must serve a purpose: reveal (orientation), hover (affordance),
  or state change (feedback). No decorative loops.
- `prefers-reduced-motion: reduce` disables the waveform animation, platform
  transitions and reveal transforms; content is shown immediately.

## 8. Interaction principles

1. **Never promise what you cannot deliver.** A control that looks like a
   transport must play audio, or it must be a link that says where it goes.
2. **Focus is always visible.** Every interactive element has a
   `:focus-visible` outline in `--gold`.
3. **Hover is a hint, not the only signal.** State is also expressed in text
   (`aria-pressed`, labels) so it survives keyboard and screen-reader use.
4. **Reveal never hides content permanently.** The reveal hook is a geometry
   check, not an IntersectionObserver, so a fast scroll cannot strand a node at
   `opacity: 0`.
