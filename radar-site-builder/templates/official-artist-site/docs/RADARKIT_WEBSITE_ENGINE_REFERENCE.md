# RADARKit Website Engine Reference — Chudy Almeida

**Status:** reference specification derived from a **completed, verified**
implementation. The Website Builder itself **does not exist yet**. This document
describes what to build, not what has been built.

**Source implementation:** `remRADAR/chudyalmeida`, branch
`feature/radar-master-build-finalize`.

**Audience:** an engineering agent building the RADAR Website Engine. Everything
here is grounded in code that exists and was tested; where something is a
proposal it is labelled **[proposed]**.

---

## 1. What is reusable

| Layer | Reusable? | Notes |
|---|---|---|
| Content modules (`src/content/*`) | **Yes, as schema** | The *shape* is reusable; the *values* are artist-specific |
| `lib/catalog.js` (sort, split, stats) | **Yes, verbatim** | Pure functions over the release schema |
| `lib/artwork.js` (asset resolution) | **Yes, verbatim** | The pending/cleared pattern is the core engine idea |
| Design tokens (`tokens.css`) | **Yes, verbatim** | RADARSite base |
| Artist accent override (`chudy.css`) | **Yes, as a 3-variable theme** | This is the theming contract |
| Layout components (Header, Footer) | **Yes** | Data-driven |
| `ReleaseArtwork`, `ReleaseRow`, `Verified`, `ExtLink` | **Yes** | Artist-agnostic |
| `VideoPlayer` facade | **Yes** | Provider-specific branch needed |
| `useRevealOnMount`, `Img` | **Yes, verbatim** | Primitives |
| `Home.jsx`, `Artist.jsx` composition | **Partly** | Section order is a template; copy is data |
| `scripts/build-epk.mjs` | **Yes, as a generator** | Reads content modules directly |

## 2. Components that can become generic builder components

| Component | Generic name | Configurable inputs |
|---|---|---|
| `Header` | `SiteHeader` | `nav[]`, `wordmark`, `latestItem` |
| `Footer` | `SiteFooter` | `nav[]`, `profileLinks[]`, `note` |
| `ReleaseArtwork` | `ArtworkPlate` | `title`, `kind`, `year`, `coverSrc?` |
| `ReleaseRow` | `CatalogueRow` | `item`, `showTracks` |
| `PlayableReleaseArtwork` | `PlayableArtwork` | `item`, `media?` |
| `VideoPlayer` | `MediaEmbed` | `provider`, `videoId`, `poster` |
| `Verified` | `StatusBadge` | `state` |
| `ExtLink` | `ExternalLink` | `href`, `label` |
| `Img` | `ResponsiveImage` | `src`, `srcSet`, `sizes`, `priority` |
| `useRevealOnMount` | `useReveal` | `deps` |

## 3. Components that are artist-specific

- `VoiceNote` — depends on whether the artist has a cleared audio introduction.
- `SpotifyPlayer` — depends on the artist's streaming platform and release.
- `PlatformRail` — the platform list is artist data.
- `Artist.jsx` career timeline — the chronology is artist data.
- `Press.jsx` — the archive is artist data.
- The `Home` section order — a template choice, not a universal truth.

## 4. Data schemas that should become common engine schemas

### `Artist`
```ts
type Artist = {
  id: string; displayName: string; monogram: string;
  roleLine: string; originLine: string; genreLine: string; label: string;
  shortBio: string; longBio: string[];
  genres: string[]; themes: string[];
  links: Record<string, string>;          // platform -> url
  profileLinks: { id, label, handle, role, url }[];
  contact: { booking: string|null; press: string|null; management: string|null; note: string };
};
```

### `Release`
```ts
type Release = {
  id: string; title: string; kind: 'Single'|'EP'|'Album'|'Mixtape';
  year: number; sortDate: string; trackCount?: number; featured?: boolean;
  summary: string; tracks?: string[]; verified: boolean;
  videoId?: string; note?: string;
  links: { platform: string; url: string; verified: boolean }[];
  // NOTE: no `artwork` field — covers resolve through the asset registry
};
```

### `PressItem`, `MediaItem`, `Photo`, `Source`
As defined in `docs/CONTENT_AND_ASSET_SCHEMA.md`.

### `Asset`
```ts
type Asset = {
  id: string; path: string; kind: 'cover'|'portrait'|'editorial'|'video';
  alt: string; width: number; height: number;
  owner: string; permission: 'cleared'|'pending'|'denied';
  approved: boolean; notes?: string;
};
```

## 5. Page architecture as configuration

**[proposed]** A site is a list of sections, each a component id plus props:

```json
{
  "artistId": "chudy-almeida",
  "theme": { "accent": "#ff6b4a", "accentBright": "#ff9b83" },
  "routes": [
    { "path": "/", "template": "artist-home", "sections": [
      { "type": "hero", "props": { "asset": "hero", "title": "displayName" } },
      { "type": "intro", "props": { "text": "shortBio" } },
      { "type": "featuredRelease", "props": { "releaseId": "unshakable" } },
      { "type": "featuredVideo", "props": { "videoId": "matimba-official" } }
    ]},
    { "path": "/catalog", "template": "catalogue" },
    { "path": "/latest", "template": "latest-release" },
    { "path": "/dashboard", "template": "artist-dashboard", "note": "browser-local draft workflow only" },
    { "path": "/catalog/:id", "template": "release-detail" },
    { "path": "/press", "template": "press-archive" },
    { "path": "/media", "template": "media-archive" },
    { "path": "/artist", "template": "artist-profile" }
  ]
}
```

The Chudy implementation is the reference for what each template renders. The
engine should ship these six templates as the default artist site.

## 6. How the RADAR design system is applied

1. Load `tokens.css` unchanged — it is the shared vocabulary.
2. Apply a **theme override** of exactly three variables:
   `--gold`, `--gold-bright`, `--gold-faint`.
3. Never fork the token file per artist. If an artist needs a different
   typographic voice, add a `--font-*` override, not a new stylesheet.

This is the whole theming contract, and it is proven: Chudy's entire visual
identity is three CSS variables.

## 7. How artist data connects to generated pages

```
artist.json ──► content modules ──► lib/catalog.js ──► templates ──► components
                                          │
                                          └──► lib/artwork.js (asset registry)
```

The engine should generate the content modules from the artist record, then
render templates against them. No template may read a raw JSON field directly;
it reads the normalised module, so sorting and asset resolution stay centralised.

## 8. How media and asset approval works

This is the most important lesson from the Chudy build.

**The baseline shipped 17 images that belonged to a different artist.** The
engine must make that impossible:

1. Every asset has an `Asset` record with `owner`, `permission` and `approved`.
2. The renderer **only** emits an `<img>` when `permission === 'cleared'` and
   `approved === true`.
3. Otherwise it emits the designed plate, announced as pending.
4. A build-time check fails if any file in the public media directory lacks an
   `Asset` record.
5. A build-time check fails if two artists' asset registries share a file hash.

Rule 5 is the one that would have caught the Chudy defect automatically.

## 9. How responsive layouts are handled

- Mobile-first CSS; fluid `clamp()` type; no fixed pixel heights on text blocks.
- Breakpoints: 520, 760, 820, 1024.
- The engine's acceptance gate must run the same sweep used here: 8 routes ×
  7 widths, asserting no overflow, no broken images, one `h1`, no console errors.

## 10. How interactions and animations are configured

- Motion tokens (`--dur-fast`, `--dur`, `--ease-out`) are global.
- Reveal is opt-in via `data-reveal`; the engine should expose it as a section
  prop (`reveal: true`).
- `prefers-reduced-motion` is handled once, in the primitive, not per component.
- **Honesty rule:** the engine must not generate a control that looks like a
  transport unless a real media source is attached. Chudy's fake voice note and
  fake Spotify transport are the cautionary example.

## 11. How the site can be generated as a standalone project

**[proposed]** `radar build <artistId>` produces:

```
dist/
  index.html
  assets/{app.js, style.css}
  media/            (only cleared assets)
  downloads/epk.pdf
  sitemap.xml
  robots.txt
  _redirects
```

The output is a static bundle with no server runtime. `functions/api/ai.js` is
optional and must not be required for the site to work.

## 12. How source export should work

**[proposed]** Export the generated project as a git repository containing:

- `src/content/*` (generated from the artist record),
- `src/lib/*` (shared, unmodified),
- `src/components/*` (shared, unmodified),
- `src/styles/tokens.css` + a three-variable theme file,
- `docs/` (the documentation package),
- `tests/` (the content-integrity suite).

The artist must be able to take the export and run `npm ci && npm run build`
with no RADAR dependency.

## 13. How hosted publishing should work

**[proposed]** Publish the `dist/` bundle to a per-artist static host, with:

- a preview URL per build,
- a custom domain bound only after explicit authorisation,
- no automatic DNS change,
- the same "no deployment without approval" rule the Chudy build followed.

## 14. What RADARMe integration will eventually require

**[proposed]** RADARMe would supply the artist record and assets. The engine
needs:

- an authenticated artist record endpoint,
- an asset upload endpoint that writes `Asset` records with `permission` and
  `approved`,
- a publish trigger that runs the build and the acceptance gate,
- a way to surface "outstanding requirements" (the `openQuestions` list) back to
  the artist so they can clear blockers.

## 15. What must be abstracted before the engine supports other artists

1. **Asset registry** — currently a `Map` in `artwork.js`; must become a real
   store with ownership and approval.
2. **Theme** — currently a CSS file; must become three variables in config.
3. **Section order** — currently hardcoded in `Home.jsx`; must become config.
4. **Platform list** — currently a literal array; must come from artist data.
5. **EPK template** — currently Chudy-specific copy; must be a template with
   slots.
6. **Press archive** — currently assumes a fixed set of outlets; must be generic.
7. **Video provider** — currently YouTube-only; needs a provider interface.

## 16. Known limitations and future improvements

- No real cover or portrait has ever been rendered; the "cleared" branch of
  `ReleaseArtwork` is untested against real data.
- `scripts/responsive-check.mjs` is stale and must be rewritten.
- No Lighthouse budget is enforced.
- No automated accessibility audit (axe) is wired in.
- The radio dock has no user playlist.
- No i18n; the site is English with Portuguese source material.
- No analytics or consent layer.
- The EPK is generated at build time only; there is no on-demand endpoint.

---

## Appendix — the five rules this build proved

1. **Never ship another artist's asset.** Hash-check every file against every
   other artist's registry.
2. **Never render a broken image.** A designed plate beats a 404.
3. **Never build a control that does nothing.** If there is no audio, link out.
4. **Never let a green test suite stand in for a browser check.** The baseline
   passed 19/19 while shipping 17 foreign images.
5. **Never invent a destination.** The Amazon link pointed at Apple Music; the
   correct fix was deletion, not a guess.

### Release workflow parity

The template includes a generic `/latest` release panel and a `/dashboard` browser-local draft workflow. The workflow stages an upcoming title, release date, writing, pre-save URL, and Spotify, Apple Music, and YouTube destinations. It validates HTTPS links and explicitly does not imply authentication, persistence, approvals, audit history, or permanent publishing.
