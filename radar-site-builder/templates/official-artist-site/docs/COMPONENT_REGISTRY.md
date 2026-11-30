# Component Registry — Chudy Almeida

Every reusable component, with its contract. "Reusable" means it can move to
another artist site without editing its internals.

---

## Layout

### `Header` — `src/components/Layout.jsx`
- **Purpose:** site chrome, primary navigation, mobile drawer.
- **Inputs:** none (reads `nav`, `artist`, `featuredRelease()`).
- **Data deps:** `content/site.js`, `content/artist.js`, `lib/catalog.js`.
- **Responsive:** nav collapses to a burger below 900 px; drawer is full-height.
- **Interaction:** solid on scroll > 24 px; closes on route change and `Escape`;
  scroll lock while open.
- **Reusable:** yes — nav items and wordmark come from content.
- **Limitation:** assumes a single "latest release" concept.

### `Footer` — `src/components/Layout.jsx`
- **Purpose:** poster name, section nav, profile links, back-to-top.
- **Reusable:** yes.

---

## Artwork

### `ReleaseArtwork` — `src/components/ReleaseArtwork.jsx`
- **Purpose:** render a release's cover, or a designed pending plate.
- **Inputs:** `release` (`{title, kind, year, id}`), `compact`.
- **Data deps:** `lib/artwork.js` (`isCoverPending`).
- **Responsive:** square at every width; `compact` shrinks type.
- **Interaction:** none (presentational).
- **Reusable:** yes — the plate is artist-agnostic; only the meta line is
  configurable.
- **Limitation:** no real-cover branch is exercised yet (no cleared covers).

### `PlayableReleaseArtwork` — `src/components/PlayableReleaseArtwork.jsx`
- **Purpose:** wrap the plate with a play affordance when a verified video exists.
- **Inputs:** `release`, `video`, `compact`, `className`.
- **Data deps:** `RadioPlayer` context.
- **Interaction:** button → `play(video)`; otherwise a link to the release page.
- **Reusable:** yes.

---

## Catalogue

### `ReleaseRow` — `src/components/ReleaseRow.jsx`
- **Purpose:** one catalogue row: year, thumb, title, badges, links, optional tracks.
- **Inputs:** `release`, `showTracks`.
- **Responsive:** 3-column mobile, 4-column ≥ 760 px.
- **Reusable:** yes.

### `ExtLink` — `src/components/ReleaseRow.jsx`
- **Purpose:** external link with an announced "opens in a new tab".
- **Reusable:** yes.

### `Verified` — `src/components/ReleaseRow.jsx`
- **Purpose:** verification badge (confirmed / needs review).
- **Reusable:** yes.

---

## Media

### `VideoPlayer` — `src/pages/Media.jsx`
- **Purpose:** official YouTube player with a click-to-load facade.
- **Inputs:** `video`, `poster` (default `true`).
- **Interaction:** facade button → iframe with `autoplay=1`.
- **Reusable:** yes — provider is YouTube-only today.
- **Limitation:** single provider; no Vimeo branch.

---

## Homepage

### `VoiceNote` — `src/pages/Home.jsx`
- **Purpose:** a real link to the artist's official channel.
- **Reusable:** yes (URL from content).
- **Note:** deliberately **not** a play button — there is no cleared audio.

### `PlatformRail` — `src/pages/Home.jsx`
- **Purpose:** one optical row of official platform links.
- **Reusable:** yes — the list is data-driven.

### `SpotifyPlayer` — `src/pages/Home.jsx`
- **Purpose:** featured-release panel; links out to Spotify.
- **Reusable:** yes.
- **Limitation:** no licensed preview, so it is a link panel, not a player.

### `YouTubeCard` — `src/pages/Home.jsx`
- **Purpose:** featured video with a poster that swaps to an iframe.
- **Reusable:** yes.

---

## Primitives

### `Img` — `src/components/Img.jsx`
- **Purpose:** responsive `<img>` with intrinsic dimensions and priority hint.
- **Reusable:** yes.

### `useRevealOnMount` — `src/components/Img.jsx`
- **Purpose:** reveal `[data-reveal]` nodes on scroll.
- **Behaviour:** rAF-throttled geometry check; reveals immediately under
  reduced motion; never leaves a node hidden.
- **Reusable:** yes.

### `Icons` — `src/components/Icons.jsx`
- **Purpose:** inline SVG icon set (external, check, alert, play, platform marks).
- **Reusable:** yes.

### `RadioProvider` / `useRadio` — `src/components/RadioPlayer.jsx`
- **Purpose:** global listening dock for verified videos.
- **Reusable:** yes.
- **Limitation:** queue is the verified-video list; no user playlist.
