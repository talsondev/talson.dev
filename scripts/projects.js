import { openProjectWindow } from "./project-window.js";

function escapeHtml(s) {
    if (s == null) return "";
    return String(s)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function slugify(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "") || "project";
}

function safeCssColor(value) {
    let s = String(value || "").trim();
    if (s.endsWith(";")) s = s.slice(0, -1).trim();
    if (!s) return "";
    if (/^(#[0-9a-fA-F]{3,8}|rgb[a]?\([^)]+\)|hsl[a]?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\))$/.test(s)) {
        return s;
    }
    return "";
}

function parseColorToRgb(color) {
    const s = String(color || "").trim();
    if (!s) return null;

    const hex = s.match(/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
    if (hex) {
        const token = hex[1];
        if (token.length === 3 || token.length === 4) {
            const r = parseInt(token[0] + token[0], 16);
            const g = parseInt(token[1] + token[1], 16);
            const b = parseInt(token[2] + token[2], 16);
            return { r, g, b };
        }
        const r = parseInt(token.slice(0, 2), 16);
        const g = parseInt(token.slice(2, 4), 16);
        const b = parseInt(token.slice(4, 6), 16);
        return { r, g, b };
    }

    const rgb = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (rgb) {
        return {
            r: Math.max(0, Math.min(255, Number(rgb[1]))),
            g: Math.max(0, Math.min(255, Number(rgb[2]))),
            b: Math.max(0, Math.min(255, Number(rgb[3]))),
        };
    }

    return null;
}

function perceivedLuminance({ r, g, b }) {
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function resolveTextPalette(primary) {
    const rgb = parseColorToRgb(primary);
    if (!rgb) {
        return { text: "#fffcf5", muted: "rgba(255, 252, 245, 0.68)" };
    }

    const isLight = perceivedLuminance(rgb) > 0.62;
    if (isLight) {
        return { text: "#161616", muted: "rgba(22, 22, 22, 0.64)" };
    }

    return { text: "#fffcf5", muted: "rgba(255, 252, 245, 0.68)" };
}

function resolveCardColors(raw) {
    const palette = raw && typeof raw.colors === "object" && !Array.isArray(raw.colors) ? raw.colors : {};
    const arrayPalette = Array.isArray(raw?.colors) ? raw.colors : [];

    const primary = safeCssColor(
        raw.colorPrimary || raw.primaryColor || palette.primary || arrayPalette[0]
    );
    const secondary = safeCssColor(
        raw.colorSecondary || raw.secondaryColor || palette.secondary || arrayPalette[1]
    );
    const accent = safeCssColor(
        raw.colorAccent || raw.accentColor || palette.accent || arrayPalette[2]
    );

    const company = safeCssColor(raw.colorCompany || palette.company || "");

    const textIdle = resolveTextPalette(primary || secondary || "");
    const hoverSurface = secondary || primary || "";
    const textHover = resolveTextPalette(hoverSurface);

    const modalBg = secondary || primary || "rgba(255, 252, 245, 0.96)";
    const toolbarBg = primary || secondary || modalBg;
    const bodyPalette = resolveTextPalette(modalBg);
    const toolbarPalette = resolveTextPalette(toolbarBg);
    const companyPalette = resolveTextPalette(company || modalBg);
    return {
        primary,
        secondary,
        accent,
        modalBg,
        toolbarBg,
        companyBg: company,
        text: textIdle.text,
        muted: textIdle.muted,
        textHover: textHover.text,
        mutedHover: textHover.muted,
        bodyText: bodyPalette.text,
        bodyMuted: bodyPalette.muted,
        toolbarText: toolbarPalette.text,
        toolbarMuted: toolbarPalette.muted,
        companyText: companyPalette.text,
        companyMuted: companyPalette.muted,
    };
}

function normalizePathWithSlug(input, slug) {
    if (!input) return "";
    const s = String(input).trim();
    if (!s) return "";
    if (/^(https?:)?\/\//i.test(s)) return s;
    if (s.startsWith("/")) return s;
    if (s.startsWith("./") || s.startsWith("../")) return s;
    if (!slug) return s;
    return `./assets/projects/${slug}/${s}`;
}

function isVideoAsset(path) {
    const s = String(path || "").toLowerCase().split("?")[0].split("#")[0];
    return [".mp4", ".webm", ".mov", ".m4v", ".ogv"].some((ext) => s.endsWith(ext));
}

const TAG_KINDS = [
    ["lang", ["html", "css", "scss", "js", "javascript", "typescript", "ts", "python", "c#", "c++", "java", "sql", "glsl", "wgsl", "bash", "shell"]],
    ["framework", ["astro", "react", "next.js", "nextjs", "eleventy", "11ty", "svelte", "vue", "tailwindcss", "tailwind", "node", "node.js", "express", "fastify", "prisma", "three.js", "gsap", "motion", "motion.dev", "sanity"]],
    ["deploy", ["netlify", "vercel", "render", "github pages", "cloudflare", "docker"]],
    ["method", ["user research", "iterative design", "market analysis", "competition analysis", "wireframing", "prototyping", "usability testing", "persona", "style guide"]],
];

function tagKind(label) {
    const s = String(label).toLowerCase().trim();
    for (const [kind, list] of TAG_KINDS) {
        if (list.includes(s)) return kind;
    }
    return "tool";
}

/* Brand colours per technology, kept separate from each project's own palette. */
const BRAND_COLORS = {
    "html": "#e34f26", "css": "#1572b6", "scss": "#cc6699",
    "js": "#f7df1e", "javascript": "#f7df1e", "typescript": "#3178c6", "ts": "#3178c6",
    "python": "#3776ab", "c#": "#68217a", "c++": "#00599c", "java": "#f89820", "sql": "#336791",
    "astro": "#ff5d01", "react": "#61dafb", "next.js": "#111111", "nextjs": "#111111",
    "eleventy": "#222222", "11ty": "#222222", "svelte": "#ff3e00", "vue": "#42b883",
    "tailwindcss": "#38bdf8", "tailwind": "#38bdf8", "node": "#339933", "node.js": "#339933",
    "express": "#444444", "fastify": "#111111", "prisma": "#5a67d8", "three.js": "#111111",
    "gsap": "#0ae448", "motion": "#7c5cff", "motion.dev": "#7c5cff",
    "sanity": "#f03e2f", "netlify": "#00c7b7", "vercel": "#111111", "render": "#46e3b7",
    "github pages": "#181717", "cloudflare": "#f38020", "docker": "#2496ed",
    "git": "#f05033", "github": "#181717", "figma": "#a259ff", "codestitch": "#8b5cf6",
    "mongodb": "#47a248", "postgresql": "#336791", "bash": "#4eaa25",
};

function tagChips(values, { max = 0 } = {}) {
    const list = (Array.isArray(values) ? values : asUrlArray(values)).filter(Boolean);
    if (!list.length) return "";

    const chip = (v) => {
        const label = escapeHtml(String(v).trim());
        const brand = BRAND_COLORS[String(v).toLowerCase().trim()];
        return brand
            ? `<li class="tag tag--${tagKind(v)}" style="--tag:${brand}">${label}</li>`
            : `<li class="tag tag--${tagKind(v)}">${label}</li>`;
    };

    /* Optional cap for tight spaces (project cards): show N pills + "+N". */
    const shown = max > 0 && list.length > max ? list.slice(0, max) : list;
    const chips = shown.map(chip);
    if (shown.length < list.length) {
        chips.push(`<li class="tag tag--more">+${list.length - shown.length}</li>`);
    }
    return `<ul class="tag-row">${chips.join("")}</ul>`;
}

function projectTags(p, options) {
    if (p.projectType === "code") {
        return tagChips([p.primaryLanguage, ...(Array.isArray(p.libraries) ? p.libraries : asUrlArray(p.libraries))].filter(Boolean), options);
    }
    return tagChips(p.stack, options);
}

function cardSubtitle(project) {
    if (project.projectType === "website") return project.tagline || project.description || "";
    if (project.projectType === "ux") return project.role || project.challenge || "";
    if (project.projectType === "code") return project.primaryLanguage || project.hardestPart || "";
    if (project.projectType === "design-system") return project.tagline || project.overview || "";
    return project.description || project.tagline || "";
}

function section(label, body) {
    if (!body) return "";
    const sectionClass = label.toLowerCase() === "links" ? "peek-section peek-section-links" : "peek-section";
    return `<section class="${sectionClass}"><h3 class="peek-section-title">${escapeHtml(label)}</h3><div class="peek-section-body">${body}</div></section>`;
}

function paragraphs(text) {
    if (!text) return "";
    return `<p>${escapeHtml(text).replaceAll("\n\n", "</p><p>").replaceAll("\n", "<br>")}</p>`;
}

function listRow(label, value) {
    if (!value) return "";
    const display = Array.isArray(value) ? value.join(", ") : String(value);
    return `<div class="peek-kv"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(display)}</dd></div>`;
}

/* Only treat values that look like real URLs as links (filters "placeholder" etc). */
function isRealLink(value) {
    return /^(https?:\/\/|\/|\.\/)/i.test(String(value || "").trim());
}

function linkRow(label, url) {
    if (!isRealLink(url)) return "";
    return `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"><span class="peek-link-label">${escapeHtml(label)}</span></a></li>`;
}

function linksSection(label, items) {
    const rows = items.filter(Boolean).join("");
    if (!rows) return "";
    const title = label
        ? `<h3 class="peek-section-title">${escapeHtml(label)}</h3>`
        : "";
    return `<section class="peek-section peek-section-links">${title}<div class="peek-section-body"><ul class="peek-links">${rows}</ul></div></section>`;
}

function asUrlArray(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    return String(val)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

function galleryBlock(urls) {
    const list = asUrlArray(urls);
    if (!list.length) return "";
    const imgs = list
        .map((u) => `<li><img src="${escapeHtml(u)}" alt="" loading="lazy" decoding="async" /></li>`)
        .join("");
    return `<ul class="peek-gallery">${imgs}</ul>`;
}

const COPY_ICON = `<svg class="proj-snippet-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 16V6a2 2 0 0 1 2-2h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const CHECK_ICON = `<svg class="proj-snippet-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M5 12.5 9.5 17 19 7.5" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FOLDER_ICON = `<svg class="proj-ds-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
const FILE_ICON = `<svg class="proj-ds-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M6 3h8l4 4v14H6V3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 3v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

function copyButton(label) {
    return `<button type="button" class="proj-snippet-copy" data-copy-snippet aria-label="Copy ${label}">${COPY_ICON}</button>`;
}

/* Copyable code snippets: [{ label, language, code }] */
function snippetBlocks(p) {
    const snippets = Array.isArray(p.snippets) ? p.snippets.filter((s) => s && s.code) : [];
    if (!snippets.length) return "";
    return snippets
        .map((s, i) => {
            const label = escapeHtml(s.label || `snippet ${i + 1}`);
            const lang = escapeHtml(String(s.language || "").trim());
            return `<figure class="proj-snippet">
    <figcaption class="proj-snippet-head">
        <span class="proj-snippet-label">${label}</span>
        ${lang ? `<span class="proj-snippet-lang">${lang}</span>` : ""}
        ${copyButton(label)}
    </figcaption>
    <pre class="proj-snippet-code"><code>${escapeHtml(s.code)}</code></pre>
</figure>`;
        })
        .join("");
}

function mediaElement(project, className = "proj-win-hero-media") {
    if (project.heroBackgroundVideo) {
        return `<video class="${className}" src="${escapeHtml(project.heroBackgroundVideo)}" autoplay muted loop playsinline preload="metadata"></video>`;
    }
    if (project.heroBackgroundImage) {
        return `<img class="${className}" src="${escapeHtml(project.heroBackgroundImage)}" alt="" loading="lazy" decoding="async" />`;
    }
    return "";
}

/* Type-specific top-of-window presentation. */
function heroMedia(project) {
    const t = project.projectType || "legacy";
    const media = mediaElement(project);

    if (t === "website") {
        const live = isRealLink(project.liveUrl) ? project.liveUrl : "";
        if (!media && !live) return "";
        const host = pHost(live) || project.slug || "preview";
        const viewport = live
            ? `<iframe class="proj-site-iframe" src="${escapeHtml(live)}" title="Live preview of ${escapeHtml(project.title || host)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
               ${media ? `<div class="proj-site-fallback" aria-hidden="true">${media}</div>` : `<div class="proj-site-fallback proj-site-fallback--empty" aria-hidden="true"></div>`}`
            : media;
        return `<div class="proj-site-cutout">
            <div class="proj-site-matte">
                <span class="proj-site-label">${live ? "Live site" : "Preview"}</span>
                <span class="proj-site-host">${escapeHtml(host)}</span>
            </div>
            <div class="proj-site-viewport${live ? " proj-site-viewport--live" : ""}">${viewport}</div>
        </div>`;
    }

    if (t === "ux") {
        const cta = [
            isRealLink(project.prototypes) ? `<a class="proj-ux-cta" href="${escapeHtml(project.prototypes)}" target="_blank" rel="noopener noreferrer">View prototype</a>` : "",
            isRealLink(project.wireframes) ? `<a class="proj-ux-cta proj-ux-cta--ghost" href="${escapeHtml(project.wireframes)}" target="_blank" rel="noopener noreferrer">Wireframes</a>` : "",
        ].filter(Boolean).join("");
        return `<div class="proj-ux-hero${media ? "" : " proj-ux-hero--plain"}">
            ${media ? `<div class="proj-ux-hero-media">${media}</div>` : ""}
            <div class="proj-ux-hero-copy">
                <p class="proj-ux-eyebrow">UX case study${project.duration ? ` · ${escapeHtml(project.duration)}` : ""}</p>
                <h2 class="proj-ux-title">${escapeHtml(project.title)}</h2>
                ${project.role ? `<p class="proj-ux-role">${escapeHtml(project.role)}</p>` : ""}
                ${cta ? `<div class="proj-ux-cta-row">${cta}</div>` : ""}
            </div>
        </div>`;
    }

    return media;
}

function pHost(url) {
    if (!isRealLink(url)) return "";
    try {
        return new URL(url).host.replace(/^www\./, "");
    } catch {
        return String(url).replace(/^https?:\/\//i, "").split("/")[0];
    }
}

/* Website projects: site preview above, case-study writeup below. */
function detailBodyWebsite(p) {
    const tagline = p.tagline
        ? `<p class="proj-site-tagline">${escapeHtml(p.tagline)}</p>`
        : "";
    const actions = [linkRow("Live site", p.liveUrl), linkRow("Source code", p.githubLink)]
        .filter(Boolean)
        .join("");
    return [
        `<header class="proj-site-intro">
            <h2 class="proj-site-heading">${escapeHtml(p.title)}</h2>
            ${tagline}
            ${actions ? `<ul class="proj-site-actions">${actions}</ul>` : ""}
        </header>`,
        section("The problem", paragraphs(p.problem)),
        section("The solution", paragraphs(p.solution)),
        p.stack ? section("Tech stack", tagChips(p.stack)) : "",
        section(
            "Project details",
            `<dl class="peek-dl">${[
                listRow("Client", p.company),
                listRow("Status", p.status),
                listRow("Key features", p.keyFeatures),
                listRow("Deployment", p.deployment),
                listRow("Category", p.category),
                listRow("Completed", p.completionDate),
            ].join("")}</dl>`
        ),
        section("Gallery", galleryBlock(p.gallery)),
    ].join("");
}

/* UX projects: interaction-focused marketing / landing page. */
function detailBodyUx(p) {
    const processBits = [
        p.persona ? `<div class="proj-ux-card"><h4>Persona</h4>${paragraphs(p.persona)}</div>` : "",
        p.keyInsight ? `<div class="proj-ux-card"><h4>Key insight</h4>${paragraphs(p.keyInsight)}</div>` : "",
    ].filter(Boolean).join("");

    return [
        `<section class="proj-ux-band proj-ux-band--challenge">
            <p class="proj-ux-kicker">The challenge</p>
            <div class="proj-ux-lede">${paragraphs(p.challenge)}</div>
        </section>`,
        `<section class="proj-ux-band">
            <p class="proj-ux-kicker">Research & process</p>
            ${tagChips(p.methods)}
            ${processBits ? `<div class="proj-ux-grid">${processBits}</div>` : ""}
        </section>`,
        `<section class="proj-ux-band">
            <p class="proj-ux-kicker">Outcome</p>
            <div class="proj-ux-outcome">${paragraphs([p.usabilityResults, p.designChanges].filter(Boolean).join("\n\n"))}</div>
        </section>`,
        p.metric
            ? `<section class="proj-ux-metric-band"><p class="proj-ux-kicker">Impact</p><p class="proj-win-metric">${escapeHtml(p.metric)}</p></section>`
            : "",
        linksSection("Explore the work", [
            linkRow("Prototype", p.prototypes),
            linkRow("Wireframes", p.wireframes),
            linkRow("User flow", p.userFlow),
            linkRow("Style guide", p.styleGuide),
        ]),
    ].join("");
}

/* Code projects: GitHub README feel — prose + copyable snippets. */
function detailBodyCode(p) {
    const stack = tagChips([
        p.primaryLanguage,
        ...(Array.isArray(p.libraries) ? p.libraries : asUrlArray(p.libraries)),
    ].filter(Boolean));
    const snippets = snippetBlocks(p);
    const install = p.installCommand
        ? `<figure class="proj-snippet proj-snippet--install">
            <figcaption class="proj-snippet-head">
                <span class="proj-snippet-label">Install</span>
                <span class="proj-snippet-lang">shell</span>
                ${copyButton("install command")}
            </figcaption>
            <pre class="proj-snippet-code"><code>${escapeHtml(p.installCommand)}</code></pre>
        </figure>`
        : "";

    return [
        `<header class="proj-readme-header">
            <h2 class="proj-readme-title">${escapeHtml(p.title)}</h2>
            ${stack ? `<div class="proj-readme-badges">${stack}</div>` : ""}
            ${linksSection("Repository", [
                linkRow("Live demo", p.demoLink),
                linkRow("Source code", p.repoUrl),
            ])}
        </header>`,
        section("About", paragraphs(p.problem || p.hardestPart)),
        p.prerequisites || install
            ? section(
                  "Getting started",
                  `${p.prerequisites ? `<p class="proj-readme-prereq"><strong>Prerequisites:</strong> ${escapeHtml(p.prerequisites)}</p>` : ""}${install}`
              )
            : "",
        section("Architecture & decisions", paragraphs([p.role, p.decisions || p.architecture].filter(Boolean).join("\n\n"))),
        snippets ? section("Code", snippets) : "",
        section("Impact", paragraphs(p.impact || p.perfSecurity)),
        section("Notes", paragraphs([p.lessonsLearned, p.futureImprovements].filter(Boolean).join("\n\n"))),
    ].join("");
}

/* Design systems: docs-style header + Win98 explorer for the component collection.
   Collection schema: [{ name, description, files: [{ name, language, description, code }] }] */
function collectionExplorer(p) {
    const folders = (Array.isArray(p.collection) ? p.collection : []).filter((f) => f && f.name);
    if (!folders.length) return "";

    const tree = folders
        .map((folder, fi) => {
            const count = (Array.isArray(folder.files) ? folder.files : []).filter((f) => f && f.name).length;
            return `<button type="button" class="proj-ds-folder${fi === 0 ? " is-active" : ""}" data-ds-folder="${fi}" aria-pressed="${fi === 0}">
                ${FOLDER_ICON}
                <span class="proj-ds-folder-name">${escapeHtml(folder.name)}</span>
                <span class="proj-ds-folder-count">${count}</span>
            </button>`;
        })
        .join("");

    const panes = folders
        .map((folder, fi) => {
            const files = (Array.isArray(folder.files) ? folder.files : []).filter((f) => f && f.name);
            const rows = files
                .map((file, si) => {
                    const active = fi === 0 && si === 0;
                    return `<button type="button" class="proj-ds-file${active ? " is-active" : ""}" data-ds-file="${fi}-${si}" aria-pressed="${active}">
                        ${FILE_ICON}
                        <span class="proj-ds-file-name">${escapeHtml(file.name)}</span>
                        ${file.language ? `<span class="proj-ds-file-lang">${escapeHtml(file.language)}</span>` : ""}
                    </button>`;
                })
                .join("");
            return `<div class="proj-ds-pane${fi === 0 ? " is-active" : ""}" data-ds-pane="${fi}"${fi === 0 ? "" : " hidden"}>
                ${folder.description ? `<p class="proj-ds-pane-desc">${escapeHtml(folder.description)}</p>` : ""}
                <div class="proj-ds-file-list">${rows || `<p class="proj-ds-empty">Empty folder</p>`}</div>
            </div>`;
        })
        .join("");

    const details = folders
        .map((folder, fi) =>
            (Array.isArray(folder.files) ? folder.files : [])
                .filter((f) => f && f.name)
                .map((file, si) => {
                    const active = fi === 0 && si === 0;
                    const code = file.code
                        ? `<figure class="proj-snippet proj-ds-snippet">
    <figcaption class="proj-snippet-head">
        <span class="proj-snippet-label">${escapeHtml(file.name)}</span>
        ${file.language ? `<span class="proj-snippet-lang">${escapeHtml(file.language)}</span>` : ""}
        ${copyButton(`Copy ${file.name}`)}
    </figcaption>
    <pre class="proj-snippet-code"><code>${escapeHtml(file.code)}</code></pre>
</figure>`
                        : "";
                    return `<div class="proj-ds-detail${active ? " is-active" : ""}" data-ds-detail="${fi}-${si}"${active ? "" : " hidden"}>
    ${file.description ? `<p class="proj-ds-detail-desc">${escapeHtml(file.description)}</p>` : ""}
    ${code}
</div>`;
                })
                .join("")
        )
        .join("");

    return `<div class="proj-ds-explorer">
        <div class="proj-ds-tree" aria-label="Collection folders">${tree}</div>
        <div class="proj-ds-panes">${panes}</div>
    </div>
    <div class="proj-ds-details" role="region" aria-label="Selected file details" aria-live="polite">${details}</div>`;
}

function detailBodyDesignSystem(p) {
    const version = p.version ? String(p.version).replace(/^v/i, "") : "";
    const explorer = collectionExplorer(p);
    const snippets = snippetBlocks(p);
    const principles = Array.isArray(p.principles) && p.principles.length
        ? `<ul class="proj-ds-principles">${p.principles.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`
        : "";

    return [
        `<header class="proj-readme-header">
            <h2 class="proj-readme-title">${escapeHtml(p.title)}${version ? ` <span class="proj-ds-version">v${escapeHtml(version)}</span>` : ""}</h2>
            ${p.stack ? `<div class="proj-readme-badges">${tagChips(p.stack)}</div>` : ""}
            ${linksSection("Explore", [
                linkRow("Documentation", p.docsUrl),
                linkRow("Source code", p.repoUrl),
            ])}
        </header>`,
        section("Overview", paragraphs(p.overview || p.problem)),
        principles ? section("Principles", principles) : "",
        Array.isArray(p.foundations) && p.foundations.length ? section("Foundations", tagChips(p.foundations)) : "",
        explorer ? section("Collection", explorer) : "",
        snippets ? section("Patterns", snippets) : "",
        section("Guidelines", paragraphs(p.guidelines)),
    ].join("");
}

function detailBodyLegacy(p) {
    return [
        section("About", paragraphs(p.description)),
        section(
            "Details",
            `<dl class="peek-dl">${[
                listRow("Company", p.company),
                listRow("Stack", p.stack),
            ].join("")}</dl>`
        ),
        p.link
            ? section(
                  "Links",
                  `<ul class="peek-links"><li><a href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer"><span class="peek-link-label">Project link</span></a></li></ul>`
              )
            : "",
    ].join("");
}

function detailBody(project) {
    const t = project.projectType || "legacy";
    if (t === "website") return detailBodyWebsite(project);
    if (t === "ux") return detailBodyUx(project);
    if (t === "code") return detailBodyCode(project);
    if (t === "design-system") return detailBodyDesignSystem(project);
    return detailBodyLegacy(project);
}

function windowAddress(project) {
    const t = project.projectType || "legacy";
    if (t === "website") return project.liveUrl || project.githubLink || `talson.dev/#${project.slug}`;
    if (t === "code") return project.repoUrl || project.demoLink || "github.com/talsondev";
    if (t === "ux") return project.prototypes || project.wireframes || "figma.com/@talson";
    if (t === "design-system") return project.docsUrl || project.repoUrl || `talson.dev/#${project.slug}`;
    return project.link || `talson.dev/#${project.slug}`;
}

function windowCompany(p) {
    const t = p.projectType || "legacy";
    let label = p.company || "";
    let meta = "";

    if (t === "website") {
        label = label || p.title;
        meta = p.status || "";
    } else if (t === "ux") {
        label = label || p.role || "Case study";
        meta = p.duration || "";
    } else if (t === "code") {
        label = label || "Repository";
        meta = p.primaryLanguage || "";
    } else if (t === "design-system") {
        label = label || "Design System";
        meta = p.version ? `v${String(p.version).replace(/^v/i, "")}` : p.status || "";
    } else {
        label = label || p.title;
    }

    const logo = p.logoImage
        ? `<img class="proj-win-company-logo" src="${escapeHtml(p.logoImage)}" alt="" loading="lazy" decoding="async" />`
        : "";
    if (!label && !logo) return "";
    const metaChip = meta ? `<span class="proj-win-company-meta">${escapeHtml(meta)}</span>` : "";
    return `<div class="proj-win-company"><div class="proj-win-company-id">${logo}<span class="proj-win-company-name">${escapeHtml(label)}</span></div>${metaChip}</div>`;
}

function windowChrome(project) {
    const t = project.projectType || "legacy";

    /* Website meta lives in the case-study body; chrome is the site frame itself. */
    if (t === "website") return "";

    /* UX landing page carries its own hero chrome. */
    if (t === "ux") return "";

    if (t === "code") {
        const file = escapeHtml(project.slug || "readme");
        return `<div class="proj-win-chrome proj-win-chrome--code">
            <span class="proj-win-tab is-active">README.md</span>
            <span class="proj-win-tab">${file}</span>
            ${project.primaryLanguage ? `<span class="proj-win-lang">${escapeHtml(project.primaryLanguage)}</span>` : ""}
        </div>`;
    }

    if (t === "design-system") {
        const version = project.version ? String(project.version).replace(/^v/i, "") : "";
        return `<div class="proj-win-chrome proj-win-chrome--code">
            <span class="proj-win-tab is-active">overview</span>
            <span class="proj-win-tab">${escapeHtml(project.slug || "collection")}</span>
            ${version ? `<span class="proj-win-lang">v${escapeHtml(version)}</span>` : ""}
        </div>`;
    }

    return "";
}

function triggerHtml(project, index) {
    const sub = cardSubtitle(project);
    const tags = projectTags(project, { max: 3 });

    const meta = tags ? `<div class="peek-card-meta" data-vt-meta>${tags}</div>` : "";
    const styleAttr = ` style="--project-card-primary:${escapeHtml(project.cardColors.primary || "")};--project-card-secondary:${escapeHtml(project.cardColors.secondary || "")};--project-card-accent:${escapeHtml(project.cardColors.accent || "")};--project-card-text:${escapeHtml(project.cardColors.text || "")};--project-card-muted:${escapeHtml(project.cardColors.muted || "")};--project-card-text-hover:${escapeHtml(project.cardColors.textHover || "")};--project-card-muted-hover:${escapeHtml(project.cardColors.mutedHover || "")};"`;
    const media = (project.heroBackgroundImage || project.logoImage)
        ? `<div class="peek-card-media" data-vt-image style="${project.heroBackgroundImage ? `--project-hero-image:url('${escapeHtml(project.heroBackgroundImage)}');` : ""}">
            ${project.logoImage ? `<img class="peek-card-logo" src="${escapeHtml(project.logoImage)}" alt="${escapeHtml(project.title)} logo" loading="lazy" decoding="async" />` : ""}
          </div>`
        : `<div class="peek-card-media peek-card-media--empty" data-vt-image aria-hidden="true"></div>`;

    return `
<button type="button" class="peek-card-trigger" data-vt-card${styleAttr} data-open-window data-project-index="${index}" aria-haspopup="dialog">
  ${media}
  <span class="peek-card-body">
    <span class="peek-card-type" data-vt-type>${escapeHtml(project.projectType || "project")}</span>
    <span class="peek-card-title">${escapeHtml(project.title)}</span>
    ${sub ? `<span class="peek-card-sub" data-vt-subtitle>${escapeHtml(sub)}</span>` : ""}
    ${meta}
  </span>
</button>`;
}

function normalizeProject(raw) {
    if (!raw || typeof raw !== "object") return null;
    const slug = raw.slug ? slugify(raw.slug) : slugify(raw.title);
    const normalized = { ...raw, slug, cardColors: resolveCardColors(raw) };

    const logo = normalized.logoImage || normalized.heroImage;
    if (logo) {
        normalized.logoImage = normalizePathWithSlug(logo, slug);
    }

    if (normalized.heroBackgroundImage) {
        normalized.heroBackgroundImage = normalizePathWithSlug(normalized.heroBackgroundImage, slug);
    }
    if (!normalized.heroBackgroundVideo && isVideoAsset(normalized.heroBackgroundImage)) {
        normalized.heroBackgroundVideo = normalized.heroBackgroundImage;
        normalized.heroBackgroundImage = "";
    }
    if (normalized.heroBackgroundVideo) {
        normalized.heroBackgroundVideo = normalizePathWithSlug(normalized.heroBackgroundVideo, slug);
    }

    if (normalized.gallery) {
        normalized.gallery = asUrlArray(normalized.gallery).map((item) => normalizePathWithSlug(item, slug));
    }

    return normalized;
}

async function readJsonFile(fileName) {
    const response = await fetch(`./data/${fileName}`);
    if (!response.ok) {
        throw new Error(`Failed loading ${fileName}: ${response.status}`);
    }
    return response.json();
}

async function fetchProjectSources() {
    const indexResponse = await fetch("./data/projects.index.json");
    if (indexResponse.ok) {
        const indexJson = await indexResponse.json();
        const files = Array.isArray(indexJson) ? indexJson : indexJson.projects;
        if (!Array.isArray(files) || !files.length) return [];

        const results = await Promise.all(
            files.map(async (fileName) => {
                const json = await readJsonFile(fileName);
                return Array.isArray(json) ? json : [json];
            })
        );

        return results.flat();
    }

    // Backward compatibility fallback for the previous single-file setup.
    const legacyResponse = await fetch("./data/projects.json");
    if (!legacyResponse.ok) {
        throw new Error(`No project index found (status ${indexResponse.status})`);
    }

    const legacy = await legacyResponse.json();
    return Array.isArray(legacy) ? legacy : [legacy];
}

const projectRegistry = new Map();
const projectBySlug = new Map();
let loadedProjects = [];

async function loadProjects() {
    const mount = document.querySelector("#projects-mount");
    if (!mount) return;

    try {
        const rawProjects = await fetchProjectSources();
        const data = rawProjects.map(normalizeProject).filter(Boolean);
        loadedProjects = data;

        projectRegistry.clear();
        projectBySlug.clear();
        data.forEach((project, i) => {
            projectRegistry.set(String(i), project);
            if (project.slug) projectBySlug.set(project.slug, project);
        });
        mount.innerHTML = data.map((project, i) => triggerHtml(project, i)).join("");
        document.dispatchEvent(new CustomEvent("projects:ready", { detail: { projects: data } }));
    } catch (err) {
        console.error("Failed to load projects:", err);
        mount.innerHTML = `<p class="peek-error">Projects could not be loaded.</p>`;
        document.dispatchEvent(new CustomEvent("projects:ready", { detail: { projects: [] } }));
    }
}

function openWindowFor(project, opener) {
    const type = project.projectType || "legacy";
    /* Stack tags: website/code show them in-body; UX uses method chips in-process. */
    const tags = type === "legacy" ? projectTags(project) : "";

    openProjectWindow({
        title: escapeHtml(project.title),
        address: escapeHtml(windowAddress(project)),
        company: windowCompany(project),
        type,
        chrome: windowChrome(project),
        tags,
        hero: heroMedia(project),
        body: detailBody(project),
        colors: project.cardColors,
        opener,
    });
}

export function getLoadedProjects() {
    return loadedProjects.slice();
}

export function openProjectBySlug(slug, opener = null) {
    const project = projectBySlug.get(slug);
    if (!project) return false;
    openWindowFor(project, opener);
    return true;
}

document.addEventListener("click", (e) => {
    const trigger = e.target instanceof Element ? e.target.closest("[data-open-window]") : null;
    if (!trigger) return;

    const project = projectRegistry.get(trigger.dataset.projectIndex);
    if (project) {
        e.preventDefault();
        openWindowFor(project, trigger);
    }
});

loadProjects();
