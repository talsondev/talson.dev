# Project Form

Small React helper app for generating project JSON files used by the portfolio site.

## What it exports

- One JSON file per project (`<slug>.json`)
- `projects.index.json` manifest listing all exported project files

## Project types

- `website` — presents the site and the code (live URL + GitHub, stack badges, gallery)
- `ux` — product landing-page flow (hero media, challenge, research, outcome, explore links)
- `code` — recruiter-friendly structure: demo/source links, problem, stack badges, role &
  decisions, impact, copyable code snippets
- `design-system` — docs-style header (version, principles, foundations) plus a Win98 file
  explorer for the component `collection` (folders → files → description + copyable code)

Each type has type-specific fields in `src/ProjectForm.jsx`.

## Code snippets

The `snippets` textarea takes one snippet per block, separated by `---`:

```
JWT verification middleware | typescript
import jwt from "jsonwebtoken";
...
---
RBAC route guard | typescript
export function requireRole(...roles) {...}
```

First line is `Label | language`, remaining lines are the code. Exported as:

```json
"snippets": [{ "label": "...", "language": "...", "code": "..." }]
```

## Collection textarea (design-system)

One folder per block separated by `---`. First line is `Folder name | description`.
File lines are `FileName | language | description`; any following plain lines become that
file's code. Exported as:

```json
"collection": [
  { "name": "Buttons", "description": "...", "files": [{ "name": "Button.jsx", "language": "jsx", "description": "...", "code": "..." }] }
]
```

## Recent schema updates reflected in the form

- Code projects restructured to: `problem`, `role`, `decisions`, `impact`, `snippets`
  (legacy `hardestPart`/`architecture`/`perfSecurity` still render as fallbacks)
- UX projects gained `company` + `colorCompany`; removed unused `beforeAfter`
- `colorCompany` added to all types (company band background)
- `heroBackgroundVideo` support (used in the project window hero strip)
- Removed `typography` from website fields (no longer used)

## Data docs

See project JSON schema and field reference in:

- `../data/README.md`
