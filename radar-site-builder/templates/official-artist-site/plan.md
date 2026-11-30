# Chudy Almeida — implementation plan

## Outcome

Adapt the cloned editorial portfolio baseline into a source-aware official artist portfolio for Chudy Almeida. Keep the reusable React/Vite architecture, five primary destinations, release detail pages, EPK surface, media archive, reduced-motion support and verified external links. Do not publish until artist or management approves the identity, photography and final brand system.

## Implementation approach

Use the existing editorial shell and replace all artist-specific data with Chudy Almeida’s verified profile, catalogue and public channels. Keep the content model source-aware: every biography, release, press item and media item points back to a source record or is explicitly marked as pending. Current artwork remains abstract/placeholder where a cleared Chudy image is not available; the site must not generate a lookalike of a real person.

## Design direction

Three possible directions were considered: **After-dark Maputo editorial** (0.04), **Solar marrabenta poster** (0.07), and **Soft-focus global songwriter diary** (0.06). Choose **After-dark Maputo editorial**.

- **Design movement:** contemporary independent-music editorial with African poster typography and dossier-like archive structure.
- **Core principles:** name-first hierarchy; catalogue as chronology; explicit source and platform states; cinematic restraint.
- **Color philosophy:** near-black and warm bone create a late-night listening room; papaya coral adds a confident, ownable pulse without reducing the artist to a generic “tropical” palette.
- **Layout paradigm:** asymmetrical editorial stages, offset release cards, ruled indexes and a left-to-right reading path rather than centered dashboard grids.
- **Signature elements:** oversized condensed wordmark, thin archive rules, coral signal marks and subtle grain.
- **Interaction philosophy:** hover and focus reveal context, not decoration; every motion should clarify a release, source or destination.
- **Animation:** slow stage drift, restrained line reveals, crossfading selected work, and complete reduced-motion fallbacks.
- **Typography system:** condensed poster face for the artist name and section titles; Georgia-like editorial serif for release names; system sans/mono for metadata.
- **Brand essence:** a Maputo-rooted singer-songwriter carrying intimate, rhythmic music into a global frame. Personality: magnetic, grounded, open.
- **Brand voice:** direct, warm, self-possessed. Example lines: “Strength, in motion.” / “Follow the signal.”
- **Wordmark & logo:** a compact “CA” monogram built from a split vertical stroke and circular counter, paired with the full uppercase name.
- **Signature brand color:** Papaya Coral `#ff6b4a`.

## Project structure

- `src/content/`: source-aware Chudy identity, catalogue, media, press and citation records.
- `src/pages/`: home, catalogue, release detail, press, media and artist/EPK views.
- `src/styles/`: inherited editorial system plus Chudy-specific palette overrides.
- `docs/chudy-almeida-source-of-truth.md`: maintained evidence and open questions.

## Constraints

No approved portrait, release cover, booking contact or production-credit sheet was found in the public sources checked. The first repo version must remain honest about those gaps.

## Homepage reference adaptation

The supplied mobile reference is the approved homepage composition for this phase. It is implemented as a centered, black, vertically stacked layout: portrait hero and oversized artist name; a compact voice-note control; a six-destination music/video platform rail; a centered artist bio; a rounded Spotify-style green player with the five public *Unshakable* tracks; and a rounded red-edged official YouTube card. The page is responsive, preserves the same order on narrow devices, and remains centered within a constrained reading width on larger screens.

The voice-note control is UI-ready and visually functional, but it does not claim to contain Chudy’s voice until an approved recording is supplied. The supplied reference image is used to create the hero crop; no unrelated artwork is reused as Chudy’s identity.
