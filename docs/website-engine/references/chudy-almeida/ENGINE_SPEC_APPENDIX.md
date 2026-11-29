# Engine specification appendix — Chudy Almeida

> **Status: proposed abstraction.** Nothing in this file is implemented. It is
derived from a completed, verified implementation so the engine can be built
from evidence.

Source: `remRADAR/chudyalmeida`, branch `feature/radar-master-build-finalize`.
Full specification: `docs/RADARKIT_WEBSITE_ENGINE_REFERENCE.md` in that repo.

---

## 1. Common schemas

### Artist
```ts
type Artist = {
  id: string; displayName: string; monogram: string;
  roleLine: string; originLine: string; genreLine: string; label: string;
  shortBio: string; longBio: string[];
  genres: string[]; themes: string[];
  links: Record<string, string>;
  profileLinks: { id: string; label: string; handle: string; role: string; url: string }[];
  contact: { booking: string|null; press: string|null; management: string|null; note: string };
};
```

### Release
```ts
type Release = {
  id: string; title: string;
  kind: 'Single' | 'EP' | 'Album' | 'Mixtape';
  year: number; sortDate: string;
  trackCount?: number; featured?: boolean;
  summary: string; tracks?: string[];
  verified: boolean; videoId?: string; note?: string;
  links: { platform: string; url: string; verified: boolean }[];
  // deliberately no `artwork` field — covers resolve through the asset registry
};
```

### PressItem
```ts
type PressItem = {
  id: string; outlet: string; published: string; dateLabel: string;
  title: string; kind: string; summary: string;
  url: string | null; verified: boolean; verificationNote: string | null;
};
```

### MediaItem / Photo
```ts
type MediaItem = {
  id: string; title: string; subtitle: string; kind: string; year: number;
  currentProject?: boolean; provider: 'youtube' | 'vimeo';
  videoId: string; url: string; confirmedBy: string;
};

type Photo = {
  id: string; title: string; caption: string; src: string;
  ratio: string; isPlaceholder: boolean; rightsNote: string;
};
```

### Asset — the core engine type
```ts
type Asset = {
  id: string; path: string;
  kind: 'cover' | 'portrait' | 'editorial' | 'video';
  alt: string; width: number; height: number;
  owner: string;
  permission: 'cleared' | 'pending' | 'denied';
  approved: boolean;
  notes?: string;
};
```

## 2. The theming contract

A new artist changes **three CSS variables**, not a stylesheet:

```css
:root {
  --gold: <accent>;
  --gold-bright: <accent-hover>;
  --gold-faint: <accent-wash>;
}
```

Everything else (`--ink*`, `--bone*`, `--font-*`, `--dur-*`, `--ease-*`) comes
from the shared RADARSite token file, unmodified. This is proven: Chudy's entire
visual identity is those three values.

**Do not fork the token file per artist.** If an artist needs a different
typographic voice, add a `--font-*` override.

## 3. The asset-approval model

This is the most important thing the Chudy build taught.

**The baseline shipped 17 images that belonged to a different artist.** The
engine must make that structurally impossible:

1. Every asset has an `Asset` record with `owner`, `permission`, `approved`.
2. The renderer emits an `<img>` **only** when `permission === 'cleared'` and
   `approved === true`.
3. Otherwise it emits a designed plate, announced as pending — never a broken
   image, never a stand-in.
4. Build fails if any file in the public media directory lacks an `Asset` record.
5. Build fails if two artists' asset registries share a file hash.

Rule 5 is the check that would have caught the Chudy defect automatically.

## 4. The acceptance gate

The engine's publish gate must run, at minimum:

| Check | Threshold |
|---|---|
| Content-integrity tests | all pass |
| Production build | succeeds |
| Routes × widths | 6 routes × 7 widths (360/390/430/768/1024/1280/1440) |
| Horizontal overflow | ≤ 1 px |
| Broken images | 0 |
| `<h1>` per route | exactly 1 |
| Console errors | 0 |
| HTTP responses ≥ 400 | 0 |
| Foreign-asset hash collision | 0 |

A green test suite alone is **not** acceptance. The Chudy baseline passed 19/19
while shipping another artist's photography.

## 5. Page templates

The six templates the engine should ship as the default artist site:

| Template | Route |
|---|---|
| `artist-home` | `/` |
| `catalogue` | `/catalog` |
| `release-detail` | `/catalog/:id` |
| `press-archive` | `/press` |
| `media-archive` | `/media` |
| `artist-profile` | `/artist` |

Section order within `artist-home` is configuration, not code.

## 6. What must be abstracted first

1. Asset registry — a `Map` today; must become a store with ownership/approval.
2. Theme — a CSS file today; must become three config values.
3. Section order — hardcoded in `Home.jsx`; must become config.
4. Platform list — a literal array; must come from artist data.
5. EPK template — Chudy-specific copy; must become a template with slots.
6. Press archive — assumes fixed outlets; must be generic.
7. Video provider — YouTube-only; needs a provider interface.

## 7. Not implemented

- The Website Builder itself.
- Any real cover or portrait rendering (the "cleared" branch is untested).
- Multi-provider video.
- i18n, analytics, consent.
- Automated accessibility audit and Lighthouse budgets.
- On-demand EPK endpoint.
- RADARMe integration of any kind.
