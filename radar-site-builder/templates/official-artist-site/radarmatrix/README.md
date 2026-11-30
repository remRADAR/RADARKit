# RADARMatrix — Website Builder Index

The entry point RADARMatrix reads to know what a generated artist site is built
from. It is a **reference index**, not a running builder: it describes the
components, templates, schemas and motion settings that exist in
`remRADAR/chudyalmeida` (branch `feature/radar-master-build-finalize`), and marks
anything not yet implemented as `proposed`.

- **Machine-readable:** [`index.json`](./index.json)
- **Derived from:** [`docs/RADARKIT_WEBSITE_ENGINE_REFERENCE.md`](../docs/RADARKIT_WEBSITE_ENGINE_REFERENCE.md)
- **Design system:** [`docs/DESIGN_SYSTEM.md`](../docs/DESIGN_SYSTEM.md)
- **Motion:** [`docs/INTERACTION_AND_MOTION.md`](../docs/INTERACTION_AND_MOTION.md), [`docs/LUMORA_MOTION_SPECS.md`](../docs/LUMORA_MOTION_SPECS.md)

## What the index contains

| Section | Purpose |
|---|---|
| `theming` | The three-variable override contract (`--gold`, `--gold-bright`, `--gold-faint`) |
| `motion` | Motion tokens, the `data-reveal` opt-in, reduced-motion rule, and the installed Lumora motion layer |
| `components` | Every component, its source path, inputs, and whether it is generic |
| `templates` | The six default artist-site routes |
| `schemas` | `Artist`, `Release`, `Asset`, `PressItem`, `MediaItem`, `Source` |
| `dataFlow` | artist.json → content modules → catalog → templates → components |
| `assetApproval` | The cleared/approved gate and the two build checks |
| `responsive` | Breakpoints and the acceptance sweep |
| `build` | `npm run build` → `dist/`, static, no server runtime |
| `honestyRules` | The five rules the Chudy build proved |
| `openItems` | What must be abstracted before the engine supports other artists |

## Status

`status: "reference"`. `docs/FINAL_IMPLEMENTATION_REPORT.md` §6 records that no
RADARKit Website Builder implementation exists — only reference documentation.
This index is the machine-readable form of that documentation. It does not claim
a builder exists, and it does not deploy anything.

## Reading it

```js
import index from './radarmatrix/index.json' with { type: 'json' };

// Which components are safe to reuse for a new artist?
const generic = index.components.filter((c) => c.generic);

// What does a theme override touch?
index.theming.overrideVariables; // ['--gold', '--gold-bright', '--gold-faint']
```
