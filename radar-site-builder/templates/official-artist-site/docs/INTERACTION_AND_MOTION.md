# Interaction and Motion — Chudy Almeida

## 1. Loading behaviour

- The app is a static SPA; there is no blocking loader. The hero image is
  `fetchPriority="high"`; everything else is lazy.
- `/media` renders **poster facades**, not iframes. Five eager YouTube embeds
  were removed because they cost several megabytes before the page's own content
  painted. The lead video still loads immediately because it is the page subject.
- Video thumbnails come from `i.ytimg.com` and are `loading="lazy"`.

## 2. Navigation behaviour

- Desktop: inline nav, active route underlined.
- Mobile: burger opens a full-height drawer; `aria-expanded` and `aria-controls`
  are set; body scroll is locked while open.
- The drawer closes on: route change, `Escape`, and any nav item click.
- Header becomes solid after 24 px of scroll.

## 3. Scroll interactions

- `useRevealOnMount` reveals `[data-reveal]` nodes once their top edge crosses
  the fold line.
- It is a **rAF-throttled geometry check**, not an IntersectionObserver, because
  fast programmatic scrolls and `#hash` jumps can beat the observer and leave
  content permanently at `opacity: 0` — an accessibility failure.
- Once every node is revealed the listeners detach.

## 4. Hover states

| Element | Hover |
|---|---|
| Nav link | accent colour |
| Release row | faint wash + 0.5 rem left shift |
| Playable artwork | plate scales 1.035, brightness up, play ring grows |
| Platform icon | border brightens, lifts 2 px |
| Video facade | poster de-saturates → saturates, scales 1.03 |
| Press item | faint wash, plate scales 1.06 |

## 5. Reveal animations

- `data-reveal` + optional `data-reveal-delay="1|2"` stagger.
- Transform + opacity only; no layout-affecting properties.

## 6. Transitions

- Route changes are instant (no page transition wrapper). This is deliberate:
  a transition that delays content is a cost, not a feature, on a content site.
- Colour and transform transitions use `--dur-fast` / `--dur` with `--ease-out`.

## 7. Modal behaviour

- The only overlay is the mobile drawer. It is not a modal dialog: it does not
  trap focus, because it is a navigation surface, not a blocking task.
- The radio dock is a non-modal aside; it can be closed at any time.

## 8. Keyboard behaviour

- Every interactive element is reachable by `Tab`.
- `:focus-visible` outlines in `--gold` on all controls, including the video
  facade, platform icons, voice link and Spotify link.
- `Escape` closes the drawer.
- External links announce "opens in a new tab" via `aria-label`.

## 9. Reduced motion

`prefers-reduced-motion: reduce`:

- disables the waveform animation,
- disables platform and voice-pill transitions,
- reveals all `[data-reveal]` nodes immediately with no listener attached.

## 10. Honesty rules (enforced by tests)

- No control may be a no-op transport. The voice note and Spotify panel are
  links, not fake players. A test asserts `setVoicePlaying` / `setPlaying` never
  reappear in `Home.jsx`.
- The media archive must use a facade. A test asserts `player--facade` exists.
