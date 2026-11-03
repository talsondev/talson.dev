# Project Data JSON Reference

This folder contains project objects used by `scripts/projects.js`, plus `skills.json` for the Skills tabs.

## File Structure

- `projects.index.json` is the manifest of project files to load.
- Each listed file is a single project object (for example `talson_dev.json`).
- `skills.json` drives the Skills card (categories, years, auto-linked projects).

## `skills.json`

Edit this file to add languages and other skills. Projects link automatically.

Skill object fields:

- `name` (required) — label shown in the UI
- `years` — number (`2` becomes "2 Years") or a custom string
- `keywords` — matched against project `stack`, `libraries`, `methods`, `primaryLanguage`, etc.
- `types` — match `projectType` (`website`, `ux`, `code`, `design-system`)
- `slugs` — always include these project slugs
- `fields` — include if the project has a truthy value on any listed field (e.g. `prototypes`)
- `excludeSlugs` — never link these projects

Example:

```json
{
  "name": "TypeScript",
  "years": 2,
  "keywords": ["typescript", "ts"]
}
```

## `projects.index.json`

Supported formats:

```json
{
  "projects": ["talson_dev.json", "casa-ridge.json", "kevduit.json"]
}
```

or:

```json
["talson_dev.json", "casa-ridge.json", "kevduit.json"]
```

## Common Project Fields

These fields can exist on any project type:

- `projectType`: `"website" | "ux" | "code" | "design-system"` (defaults to legacy rendering if omitted)
- `slug`: slug-safe id used for naming and asset path normalization
- `title`: display title
- `logoImage`: logo path or URL
- `heroBackgroundImage`: hero image path or URL
- `heroBackgroundVideo`: hero video path or URL (used in modal top "window")
- `colorPrimary`, `colorSecondary`, `colorAccent`: optional theme colors

Paths can be:

- absolute web paths (e.g. `/assets/foo/bar.png`)
- relative project asset names (auto-normalized to `./assets/projects/<slug>/...`)
- full URLs

## Code Project Schema (`projectType: "code"`)

Code projects render in a recruiter-friendly structure inside the project window:

1. **Live demo & source** — `demoLink` + `repoUrl` (prominent link row)
2. **The problem** — `problem` (2-sentence summary; falls back to legacy `hardestPart`)
3. **Tech stack** — `primaryLanguage` + `libraries` rendered as brand-coloured badges
4. **Role & decisions** — `role` + `decisions` (why tools, challenges, solutions; falls back to legacy `architecture`)
5. **Impact & results** — `impact` (metrics; falls back to legacy `perfSecurity`)
6. **Code** — `snippets` array with copy buttons
7. **Notes** — optional `lessonsLearned` + `futureImprovements`

### Snippets

```json
"snippets": [
  { "label": "JWT verification middleware", "language": "typescript", "code": "..." }
]
```

Each snippet renders as a labelled code block with a Copy button (clipboard API with
execCommand fallback). `language` is display-only metadata.

## UX Project Schema (`projectType: "ux"`)

UX projects render as a product landing page inside the project window:

- **Hero** — `heroBackgroundVideo` (preferred) or `heroBackgroundImage`, full-bleed strip
- **The challenge** — `challenge`
- **Research & process** — `methods` (chips), `persona`, `keyInsight`
- **Outcome** — `usabilityResults`, `designChanges`
- **Impact** — `metric`
- **Explore** — `userFlow`, `wireframes`, `prototypes`, `styleGuide` (only real URLs render)

Meta (role, duration, accessibility) shows in the window company band and toolbar.

## Website Project Schema (`projectType: "website"`)

Websites present the site and the code:

- **Website & code** — `liveUrl` + `githubLink` (prominent link row)
- **Overview** — `tagline`, `problem`, `solution`
- **Tech stack** — `stack` as brand-coloured badges
- **Details** — `company`, `status`, `keyFeatures`, `deployment`, `category`, `completionDate`
- **Gallery** — `gallery` images

## Design System Schema (`projectType: "design-system"`)

Design systems render a docs-style header plus a **Win98 file explorer** for the component
collection inside the project window:

- **Header** — `title` + `version` chip, `stack` badges, links: `docsUrl`, `repoUrl`
- **Overview** — `overview` (falls back to `problem`)
- **Principles** — `principles` array
- **Foundations** — `foundations` array rendered as chips
- **Collection** — `collection` rendered as an interactive two-pane explorer:
  - left: folders (with file counts)
  - right: files of the selected folder
  - below: selected file's `description` + `code` (copyable snippet)
- **Patterns** — `snippets` (same copyable format as code projects)
- **Guidelines** — `guidelines`

### Collection format

```json
"collection": [
  {
    "name": "Buttons",
    "description": "Interactive button variants",
    "files": [
      { "name": "Button.jsx", "language": "jsx", "description": "Primary button", "code": "..." },
      { "name": "button.css", "language": "css", "description": "Button styles" }
    ]
  }
]
```

`code` is optional — description-only files render without a snippet. See
`design-system.sample.json` for a working example (not loaded by the site until added to
`projects.index.json`).

## Colour system

- `colorCompany` — company band background (separate zone above the project area)
- `colorPrimary` / `colorSecondary` — project toolbar and body zones
- `colorAccent` — accents, links, highlights
- Tech stack badges use their own brand colours (see `BRAND_COLORS` in `scripts/projects.js`),
  independent of the project palette.

## Link filtering

Link fields only render when the value looks like a real URL (`http(s)://`, `/`, `./`).
Placeholder values such as `"placeholder"` or `"StyleGuideurls"` are ignored.

## Legacy fields

Legacy code fields (`hardestPart`, `architecture`, `perfSecurity`) still render as fallbacks
when the new fields are absent, so old JSON files keep working.

## Notes

- `slug` and `typography` are no longer shown in modal details.
- Bottom modal links are generated from project-type-specific link fields.
- Top modal "window" navigation uses the primary project link (`liveUrl`, `prototypes`, `demoLink`, etc.).
