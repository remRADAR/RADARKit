# Website Architecture — Chudy Almeida

## 1. Page architecture

| Route | Component | Purpose |
|---|---|---|
| `/` | `src/pages/Home.jsx` | Artist masthead, hero, introduction, featured release, official video, entry points |
| `/catalog` | `src/pages/Catalog.jsx` | Full catalogue with filters, solo/collaboration split, stats |
| `/catalog/:id` | `src/pages/ReleaseDetail.jsx` | Single release: artwork, tracklist, official destinations, source note |
| `/press` | `src/pages/Press.jsx` | Editorial archive with verification states |
| `/media` | `src/pages/Media.jsx` | Official video archive, portrait, channel grid |
| `/artist` | `src/pages/Artist.jsx` | Biography, career timeline, EPK download, open questions, sources |
| `*` | `src/pages/NotFound.jsx` | 404 |

Routing is `react-router-dom` v6 with `BrowserRouter`. Cloudflare Pages SPA
fallback is provided by `public/_redirects`.

## 2. Shared layout

`src/App.jsx` composes `Header` + `<Routes>` + `Footer` from
`src/components/Layout.jsx`, wrapped by `RadioProvider` in `src/main.jsx`.

- **Header** — wordmark, primary nav, "latest release" chip, mobile burger.
  Becomes solid after 24 px of scroll; closes on route change and on `Escape`.
- **Footer** — poster-scale name, section nav, profile links, back-to-top.
- **RadioDock** — a global listening dock rendered by `RadioProvider`; it only
  appears when a verified video is selected.

## 3. Component hierarchy

```
App
├── Header
│   ├── Wordmark
│   └── (drawer) mobile nav
├── <Routes>
│   ├── Home
│   │   ├── VoiceNote (link)
│   │   ├── PlatformRail
│   │   ├── SpotifyPlayer (link panel)
│   │   └── YouTubeCard (click-to-load)
│   ├── Catalog
│   │   └── ReleaseRow → PlayableReleaseArtwork → ReleaseArtwork
│   ├── ReleaseDetail
│   │   └── PlayableReleaseArtwork → ReleaseArtwork
│   ├── Press
│   │   └── ReleaseArtwork (plate)
│   ├── Media
│   │   └── VideoPlayer (facade → iframe)
│   └── Artist
│       └── Verified, timeline, EPK block
├── Footer
└── RadioDock (from provider)
```

## 4. Content model

All factual content lives in `src/content/` and is imported by pages. No page
hardcodes an artist fact.

| Module | Exports | Shape |
|---|---|---|
| `artist.js` | `artist`, `career`, `openQuestions` | identity, links, profile links, contact, biography, chronology |
| `releases.js` | `soloReleases`, `collaborations`, `catalogDisclosure` | release records |
| `press.js` | `press`, `pressNote` | editorial records |
| `media.js` | `videos`, `channels`, `photography`, `mediaDisclosure` | media records |
| `sources.js` | `sources` | provenance records |
| `site.js` | `site`, `nav`, `homeCopy` | site copy and navigation |

### Release record

```js
{
  id, title, kind, year, sortDate, trackCount?, featured?,
  summary, tracks?, verified, videoId?, links: [{ platform, url, verified }],
  note?
}
```

`artwork` is deliberately **not** a field: a release never names a cover file.
Cover resolution is centralised in `src/lib/artwork.js`.

## 5. Data flow

```
content/*.js  ──►  lib/catalog.js (sort, filter, stats)  ──►  pages  ──►  components
                        │
                        └──►  lib/artwork.js (cover/portrait resolution)
```

`lib/catalog.js` owns ordering (`byNewest`), the solo/collaboration split, and
derived statistics. Pages never re-sort.

## 6. Asset handling

- `public/media/placeholder-art.svg` is the only shipped image.
- `src/lib/artwork.js` is the single registry. `coverFor(release)` returns `null`
  until a cleared cover is registered in `CLEARED_COVERS`; `art.*` returns the
  placeholder until a cleared portrait is registered.
- Components branch on `isCoverPending()` to render a designed plate rather than
  an `<img>` with a missing `src`.
- Video thumbnails come from `i.ytimg.com` and are only fetched when the facade
  is rendered.

## 7. SEO architecture

- `index.html` carries title, description, Open Graph and Twitter tags.
- `public/sitemap.xml` lists every route exactly once (enforced by a test).
- `public/robots.txt` points at the sitemap.
- Each page sets its own `<h1>`; exactly one per route (enforced by the browser
  sweep).

## 8. EPK generation

`scripts/build-epk.mjs` imports the same `src/content/` modules the site uses,
renders a print stylesheet, and writes:

- `public/downloads/epk-source.html` (git-ignored intermediate)
- `public/downloads/chudy-almeida-epk.pdf` (committed deliverable)

Because it reads the content modules directly, the EPK cannot drift from the
site. It also prints the "open items" list, so a journalist sees exactly what is
not yet published.

## 9. Build and export

- `vite build` → `dist/` (static, no server runtime).
- `functions/api/ai.js` is an optional Cloudflare Pages Function; the site does
  not depend on it.
- `wrangler.jsonc` describes the Pages project but no deployment is performed by
  this repository.
