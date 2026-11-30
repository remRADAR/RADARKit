# Content and Asset Schema — Chudy Almeida

## 1. Artist information

`src/content/artist.js` → `artist`

```js
{
  displayName, monogram, roleLine, originLine, genreLine, label,
  shortBio, longBio: [string], genres: [string], themes: [string],
  links: { appleMusic, audiomack, spotify, youtube, instagram, facebook },
  profileLinks: [{ id, label, handle, role, url }],
  contact: { booking, press, management, note }
}
```

`career: [{ id, year, label, title, body, status, sourceIds }]`
`openQuestions: [{ id, question, detail }]`

## 2. Catalogue

`src/content/releases.js` → `soloReleases`, `collaborations`

```js
{
  id, title, kind, year, sortDate, trackCount?, featured?,
  summary, tracks?, verified, videoId?,
  links: [{ platform, url, verified }],
  note?
}
```

**Invariants (tested):**
- `id` unique across both arrays.
- `year` is an integer.
- at least one official link.
- `verified === false` ⇒ `note` present.
- `artwork` must **not** be present — covers resolve through `lib/artwork.js`.
- solo and collaboration sets are disjoint.

## 3. Press

`src/content/press.js` → `press`

```js
{ id, outlet, published, dateLabel, title, kind, summary, url, verified, verificationNote }
```

**Invariants:** newest-first; an item without `url` must carry a
`verificationNote`.

## 4. Media

`src/content/media.js` → `videos`, `channels`, `photography`

```js
// video
{ id, title, subtitle, kind, year, currentProject?, provider, videoId, url, confirmedBy }
// photography
{ id, title, caption, src, ratio, isPlaceholder, rightsNote }
```

**Invariants:** `videoId` matches `/^[A-Za-z0-9_-]{11}$/`; `confirmedBy` present.

## 5. Official links

`artist.links` is the single source of outbound destinations. A test asserts
every URL is `https` and on an allow-listed official host. No link may be
guessed: if a destination is not verified, the entry is removed rather than
pointed at a near-miss (this is why the Amazon Music entry was deleted — it
pointed at Apple Music).

## 6. Asset metadata

`src/lib/artwork.js` is the asset registry.

```js
PLACEHOLDER_ART = '/media/placeholder-art.svg'
CLEARED_COVERS: Map<releaseId, path>   // empty today
coverFor(release) -> path | null
isCoverPending(release) -> boolean
art.heroWide | art.artistPortrait | art.profilePortrait -> { src, alt, width, height }
```

## 7. Verification and approval states

| State | Meaning | Where |
|---|---|---|
| `verified: true` | destination reachable and matched to the record | releases, press |
| `verified: false` | needs distributor confirmation; `note` explains | releases |
| `isPlaceholder: true` | no cleared asset; placeholder rendered | photography |
| `data-artwork="pending"` | no cleared cover; plate rendered | ReleaseArtwork |
| `status: 'confirmed'` | source-backed career entry | career |

## 8. Outstanding content requirements

1. Cleared artist photography (portrait + at least one editorial image).
2. Cleared cover artwork for all six releases.
3. Licensed audio preview (or explicit decision to link out only).
4. Booking and press contacts.
5. Distributor reconciliation of the catalogue.
6. Production credits (producer, mix, master).
7. Confirmation of the management address's scope.

## 9. Asset provenance rule

Every file in `public/media/` must be traceable to the artist or management.
A test asserts `public/media/` contains **only** `placeholder-art.svg`. This
exists because the baseline shipped 17 files that were byte-identical to another
artist's project.
