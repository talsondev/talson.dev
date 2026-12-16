# Project Form

Small React helper app for generating project JSON files used by the portfolio site.

## What it exports

- One JSON file per project (`<slug>.json`)
- `projects.index.json` manifest listing all exported project files

## Project types

- `website` — showcases a site in a general, e-commerce, or landing page layout
- `ux` — case study with optional structured research, design stages, and image details
- `code` — recruiter-friendly structure: demo/source links, problem, stack badges, role &
  decisions, impact, copyable code snippets
- `design-system` — docs-style header (version, principles, foundations) plus a Win98 file
  explorer for the component `collection` (folders → files → description + copyable code)

All types support an optional top-level `summary` for project cards. Existing fields remain
available. The form authors and downloads JSON; its preview list is not a rendered project
page. It does not import existing JSON or upload images. Publish image assets separately and
enter their site-root paths (such as `/assets/plata-ux/welcome.png`) or URLs.

## Website layouts

The selector exports `websiteLayout` as `showcase` (default), `e-commerce`, or `landingpage`.
All three keep the existing website fields and accept an optional `impact` outcome. For
`landingpage`, `callToAction` is optional link text, not a URL; the link still uses `liveUrl`.
For `e-commerce`, use **Add commerce feature** to enter each item in `commerceFeatures`
(an array of strings). Optional `commerceMetrics` stores measured `{ value, label }` rows.
Variant-specific fields are exported only for the selected layout.

## UX case studies

Choose **UX Case Study** and fill in **Detailed case study** to export the same `caseStudy`
structure used by [`../data/plata-ux.json`](../data/plata-ux.json). The existing UX fields,
including `heroBackgroundImage` and `metric`, remain top-level.

| Field | Exported value |
| --- | --- |
| `headline`, `overview`, `year`, `industry`, `heroAlt`, `metricLabel` | Strings. `metricLabel` labels the top-level `metric`. |
| `heroWidth`, `heroHeight` | Positive integer pixel dimensions. Enter both to size the hero on the page. |
| `tools`, `nextSteps` | Arrays of strings, one per added row. |
| `findings`, `priorities` | Arrays of `{ value, label }` rows. Both fields are required when a row is added; `value` is text (e.g. `66.7%`). |
| `stages` | Array of `{ title, body, images }` rows. An added stage needs a title; its body and images are optional. |
| `stages[].images` | Array of `{ src, alt, caption, width, height }` rows. An added image needs a path or URL (`src`). Describe the image in `alt` and enter both integer pixel dimensions if known. |
| `credit` | Object with `label`, `url` (full URL), and `note`. |

Use the add and remove buttons to manage rows, including images within each stage. Blank
optional fields and empty lists are omitted; leaving the section blank omits `caseStudy`.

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
