# Project Data JSON Reference

This folder is the source for the portfolio's project cards and static project pages. `skills.json` drives the Skills tabs and links to the same pages.

## File Structure

- `projects.index.json` is the manifest of project files to load.
- Each listed file is a single project object (for example `talson_dev.json`).
- `skills.json` drives the Skills card (categories, years, auto-linked projects).

## Regenerating project pages

From the repository root, run `npm run build:projects` after changing the index, a listed project JSON file, the page template, or the shared project data helpers. The Node script reads the manifest and writes `projects/<slug>/index.html`. Keep the generated files with the source changes: the host serves them directly at `/projects/<slug>/` and does not need a build step. Serve the repository root over HTTP for local previews.

| `projectType` | Page template | Primary content |
| --- | --- | --- |
| `website` | Showcase, E-commerce, or Landing page | Choose `websiteLayout` to change how the site preview, project story, and live link are presented |
| `ux` | Design & UX | Research, prototype, findings, and impact |
| `design-system` | Design & UX | Documentation, principles, foundations, and optional collection |
| `code` | Code | Repository links, setup, implementation, and copyable snippets |

Missing or unrecognized types use the Website layout with the legacy project description, stack, and link. The generator rejects duplicate normalized slugs. Keep slugs stable to preserve URLs: lower-case hyphens and underscores are preserved, and the title is used if no slug is supplied. If you rename or remove a project, also remove its old generated `index.html`; the script does not delete files.

The homepage and project pages share `scripts/project-transitions.js` and `styles/global.css`. During cross-document slides, the incoming content moves over an opaque layer that fades from `--background` to the destination page color. The outgoing page snapshot is hidden. Project cards, Skills links, and Back to projects still use ordinary navigation in unsupported browsers or with reduced motion.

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

- `projectType`: `"website" | "ux" | "code" | "design-system"` (defaults to legacy content if omitted)
- `slug`: slug-safe id used for naming and asset path normalization
- `title`: display title
- `summary`: optional project-list description (for UX, also shown in the case study opening). If omitted, cards use existing project prose.
- `logoImage`: logo path or URL
- `heroBackgroundImage`: hero image path or URL
- `heroBackgroundVideo`: optional playable preview; the image is used as its poster or as a still preview if the local video is unavailable
- `colorPrimary`, `colorSecondary`, `colorAccent`: optional theme colors

Paths can be:

- absolute web paths (e.g. `/assets/foo/bar.png`)
- site-relative paths starting with `./`, relative to the site root
- relative project asset names (auto-normalized to `/assets/projects/<slug>/...`)
- full URLs

## Code Project Schema (`projectType: "code"`)

Code project pages include:

1. **Live demo & source** — `demoLink` + `repoUrl` (prominent link row)
2. **The problem** — `problem` (2-sentence summary; falls back to legacy `hardestPart`)
3. **Tech stack & setup** — `primaryLanguage` + `libraries` as brand-coloured badges, optional `environment`, `prerequisites`, and copyable `installCommand`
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

UX case study pages include:

- **Preview** — `heroBackgroundVideo` (plays on request) or `heroBackgroundImage`
- **The challenge** — `challenge`
- **User research** — `usabilityResults`, `methods` (chips), `persona`, `keyInsight`
- **Outcome** — `designChanges`
- **Impact** — `metric`
- **Explore** — `userFlow`, `wireframes`, `prototypes`, `styleGuide` (only real URLs render)

Role and duration appear in the header; `accessibility` appears in its own section when supplied.

The optional `caseStudy` object adds editorial content. See `plata-ux.json` for a complete example:

- `headline`, `overview`, `year`, `industry`, `tools` — opening copy and project facts
- `heroAlt`, `heroWidth`, `heroHeight` — accessible image description and intrinsic size
- `findings`, `priorities` — arrays of `{ "value": "92%", "label": "Preferred short videos" }`
- `stages` — ordered `{ title, body, images }` entries. Each image takes `src` (site-root path or URL), `alt`, optional `caption`, and `width`/`height` in pixels.
- `nextSteps` — list of follow-up ideas; `metricLabel` optionally renames the metrics section
- `credit` — `{ label, url, note }` for collaborators and sources

## Website Project Schema (`projectType: "website"`)

Choose `websiteLayout` in the form or JSON. Missing or unknown values default to `showcase`:

- `showcase` leads with a wide preview and a two-column story at desktop widths. The page uses `colorSecondary` as its background, falling back to `colorPrimary`.
- `e-commerce` pairs the storefront preview with the intro and highlights `commerceFeatures` (a list of strings). It falls back to `keyFeatures` if no commerce features are supplied. Add verified results as `commerceMetrics` rows (`{ value, label }`) to show a metrics section. The page uses `colorPrimary` for its background, falling back to `colorSecondary`.
- `landingpage` uses a centered headline, a CSS-only animated graphic, and a prominent live-site link. `callToAction` sets that link’s text; the destination is still `liveUrl`. The page uses `colorSecondary` as its background, falling back to `colorPrimary`.

All three support:

- **Website & code** — `liveUrl` + `githubLink` (prominent link row)
- **Story** — `tagline`, `problem`, `solution`, and optional `impact`
- **Tech stack** — `stack` as brand-coloured badges
- **Details** — `company`, `status`, `keyFeatures`, `deployment`, `category`, `completionDate`
- **Gallery** — `gallery` images

## Design System Schema (`projectType: "design-system"`)

Design system pages use a docs-style header and can include a component collection:

- **Header** — `title` + `version` chip, `stack` badges, links: `docsUrl`, `repoUrl`
- **Overview** — `overview` (falls back to `problem`)
- **Principles** — `principles` array
- **Foundations** — `foundations` array rendered as chips
- **Collection** — expandable folders (with file counts) and files; opening a file reveals its `description` and copyable `code`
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

- `colorCompany` — logo and company label background
- `colorPrimary` / `colorSecondary` — project header and card colors
- `colorAccent` — accents and highlights
- Tech stack badges use their own brand colours (see `BRAND_COLORS` in `scripts/project-data.mjs`),
  independent of the project palette.

## Link filtering

Link fields only render when the value looks like a real URL (`http(s)://`, `/`, `./`, `../`).
Placeholder values such as `"placeholder"` or `"StyleGuideurls"` are ignored.

## Legacy fields

Legacy code fields (`hardestPart`, `architecture`, `perfSecurity`) still render as fallbacks
when the new fields are absent, so old JSON files keep working.
