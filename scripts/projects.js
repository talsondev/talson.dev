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

function stackLine(project) {
    const s = project.stack;
    if (!s) return "";
    if (Array.isArray(s)) return s.join(", ");
    return String(s);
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

function tagChips(values) {
    const list = (Array.isArray(values) ? values : asUrlArray(values)).filter(Boolean);
    if (!list.length) return "";
    const chips = list.map((v) => {
        const label = escapeHtml(String(v).trim());
        const brand = BRAND_COLORS[String(v).toLowerCase().trim()];
        return brand
            ? `<li class="tag tag--${tagKind(v)}" style="--tag:${brand}">${label}</li>`
            : `<li class="tag tag--${tagKind(v)}">${label}</li>`;
    });
    return `<ul class="tag-row">${chips.join("")}</ul>`;
}

function projectTags(p) {
    if (p.projectType === "code") {
        return tagChips([p.primaryLanguage, ...(Array.isArray(p.libraries) ? p.libraries : asUrlArray(p.libraries))].filter(Boolean));
    }
    return tagChips(p.stack);
}

function cardSubtitle(project) {
    if (project.projectType === "website") return project.tagline || project.description || "";
    if (project.projectType === "ux") return project.role || project.challenge || "";
    if (project.projectType === "code") return project.primaryLanguage || project.hardestPart || "";
    return project.description || project.tagline || "";
}

function primaryLink(project) {
    if (project.projectType === "website") return project.liveUrl || project.githubLink;
    if (project.projectType === "ux") return project.prototypes || project.wireframes;
    if (project.projectType === "code") return project.demoLink || project.repoUrl;
    return project.link || project.liveUrl;
}

function linkLabel(project) {
    if (project.projectType === "website") {
        if (project.liveUrl) return "Live site";
        if (project.githubLink) return "GitHub";
    }
    if (project.projectType === "ux") {
        if (project.prototypes) return "Prototype";
        if (project.wireframes) return "Wireframes";
    }
    if (project.projectType === "code") {
        if (project.demoLink) return "Demo";
        if (project.repoUrl) return "Repository";
    }
    if (project.link) return "Link";
    return "Open";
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

function detailBodyWebsite(p) {
    const overviewText = [p.tagline, p.problem, p.solution].filter(Boolean).join("\n\n");
    const hero = p.heroImage
        ? section("Hero", `<img src="${escapeHtml(p.heroImage)}" alt="" loading="lazy" decoding="async" />`)
        : "";

    return [
        overviewText ? section("Overview", paragraphs(overviewText)) : "",
        hero,
        section(
            "Details",
            `<dl class="peek-dl">${[
                listRow("Client", p.company),
                listRow("Status", p.status),
                p.stack ? `<div class="peek-kv"><dt>Stack</dt><dd>${tagChips(p.stack)}</dd></div>` : "",
                listRow("Key features", p.keyFeatures),
                listRow("Deployment", p.deployment),
                listRow("Category", p.category),
                listRow("Completed", p.completionDate),
            ].join("")}</dl>`
        ),
        section("Gallery", galleryBlock(p.gallery)),
        section(
            "Links",
            `<ul class="peek-links">${[
                p.liveUrl && `<li><a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live site</a></li>`,
                p.githubLink && `<li><a href="${escapeHtml(p.githubLink)}" target="_blank" rel="noopener noreferrer">GitHub</a></li>`,
            ]
                .filter(Boolean)
                .join("")}</ul>`
        ),
    ].join("");
}

function detailBodyUx(p) {
    return [
        section("Challenge", paragraphs(p.challenge)),
        section("Process", `${tagChips(p.methods)}${paragraphs([p.persona, p.keyInsight].filter(Boolean).join("\n\n"))}`),
        section(
            "Details",
            `<dl class="peek-dl">${[
                listRow("Role", p.role),
                listRow("Duration", p.duration),
                listRow("Accessibility", p.accessibility),
                listRow("Metric", p.metric),
            ].join("")}</dl>`
        ),
        section("Research & outcomes", paragraphs([p.usabilityResults, p.designChanges].filter(Boolean).join("\n\n"))),
        section(
            "Links",
            `<ul class="peek-links">${[
                p.userFlow && `<li><a href="${escapeHtml(p.userFlow)}" target="_blank" rel="noopener noreferrer">User flow</a></li>`,
                p.wireframes && `<li><a href="${escapeHtml(p.wireframes)}" target="_blank" rel="noopener noreferrer">Wireframes</a></li>`,
                p.prototypes && `<li><a href="${escapeHtml(p.prototypes)}" target="_blank" rel="noopener noreferrer">Prototype</a></li>`,
                p.styleGuide && `<li><a href="${escapeHtml(p.styleGuide)}" target="_blank" rel="noopener noreferrer">Style guide</a></li>`,
            ]
                .filter(Boolean)
                .join("")}</ul>`
        ),
    ].join("");
}

function detailBodyCode(p) {
    return [
        section("Summary", paragraphs([p.hardestPart, p.architecture].filter(Boolean).join("\n\n"))),
        section(
            "Technical",
            `<dl class="peek-dl">${[
                listRow("Language", p.primaryLanguage),
                listRow("Libraries", p.libraries),
                listRow("Environment", p.environment),
                listRow("Prerequisites", p.prerequisites),
                listRow("Install", p.installCommand),
            ].join("")}</dl>`
        ),
        section("Performance & security", paragraphs(p.perfSecurity)),
        section("Lessons learned", paragraphs(p.lessonsLearned)),
        section("Future work", paragraphs(p.futureImprovements)),
        section(
            "Links",
            `<ul class="peek-links">${[
                p.repoUrl && `<li><a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Repository</a></li>`,
                p.demoLink && `<li><a href="${escapeHtml(p.demoLink)}" target="_blank" rel="noopener noreferrer">Live demo</a></li>`,
            ]
                .filter(Boolean)
                .join("")}</ul>`
        ),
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
                  `<ul class="peek-links"><li><a href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer">Project link</a></li></ul>`
              )
            : "",
    ].join("");
}

function detailBody(project) {
    const t = project.projectType || "legacy";
    if (t === "website") return detailBodyWebsite(project);
    if (t === "ux") return detailBodyUx(project);
    if (t === "code") return detailBodyCode(project);
    return detailBodyLegacy(project);
}

function windowAddress(project) {
    const t = project.projectType || "legacy";
    if (t === "website") return project.liveUrl || project.githubLink || `talson.dev/#${project.slug}`;
    if (t === "code") return project.repoUrl || project.demoLink || "github.com/talsondev";
    if (t === "ux") return project.prototypes || project.wireframes || "figma.com/@talson";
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

    if (t === "website") {
        const tools = [project.category, project.completionDate]
            .filter(Boolean)
            .map((v) => `<span class="proj-win-tool">${escapeHtml(v)}</span>`)
            .join("");
        return tools ? `<div class="proj-win-chrome proj-win-chrome--site">${tools}</div>` : "";
    }

    if (t === "code") {
        const install = project.installCommand || "npm install";
        return `<div class="proj-win-chrome proj-win-chrome--code">
            <span class="proj-win-tab is-active">${escapeHtml(project.slug || "readme")}.md</span>
            <span class="proj-win-tab">setup.sh</span>
            <code class="proj-win-cmd">$ ${escapeHtml(install)}</code>
        </div>`;
    }

    if (t === "ux") {
        const tools = [project.accessibility]
            .filter(Boolean)
            .map((v) => `<span class="proj-win-tool">${escapeHtml(v)}</span>`)
            .join("");
        return tools ? `<div class="proj-win-chrome proj-win-chrome--ux">${tools}</div>` : "";
    }

    return "";
}

function triggerHtml(project, index) {
    const sub = cardSubtitle(project);
    const stack = stackLine(project);
    const url = primaryLink(project);
    const linkText = linkLabel(project);

    const meta = stack ? `<p class="peek-card-meta"><span class="peek-card-stack">${escapeHtml(stack)}</span></p>` : "";
    const slugLine = project.slug ? `<span class="peek-card-type">${escapeHtml(project.slug)}</span>` : "";
    const link = url
        ? `<span class="peek-card-footer" data-no-modal><span class="peek-card-link">${escapeHtml(linkText)} →</span></span>`
        : "";
    const primaryAttr = url ? ` data-primary-url="${escapeHtml(url)}"` : "";
    const styleAttr = ` style="--project-card-primary:${escapeHtml(project.cardColors.primary || "")};--project-card-secondary:${escapeHtml(project.cardColors.secondary || "")};--project-card-accent:${escapeHtml(project.cardColors.accent || "")};--project-card-text:${escapeHtml(project.cardColors.text || "")};--project-card-muted:${escapeHtml(project.cardColors.muted || "")};--project-card-text-hover:${escapeHtml(project.cardColors.textHover || "")};--project-card-muted-hover:${escapeHtml(project.cardColors.mutedHover || "")};"`;
    const media = (project.heroBackgroundImage || project.logoImage)
        ? `<div class="peek-card-media" data-vt-image style="${project.heroBackgroundImage ? `--project-hero-image:url('${escapeHtml(project.heroBackgroundImage)}');` : ""}">
            ${project.logoImage ? `<img class="peek-card-logo" src="${escapeHtml(project.logoImage)}" alt="${escapeHtml(project.title)} logo" loading="lazy" decoding="async" />` : ""}
          </div>`
        : "";

    return `
<button type="button" class="peek-card-trigger" data-vt-card${primaryAttr}${styleAttr} data-open-window data-project-index="${index}" aria-haspopup="dialog">
  ${media}
  <span class="peek-card-type" data-vt-type>${escapeHtml(project.projectType || "project")}</span>
  ${slugLine}
  <span class="peek-card-title">${escapeHtml(project.title)}</span>
  ${sub ? `<span class="peek-card-sub" data-vt-subtitle>${escapeHtml(sub)}</span>` : ""}
  ${meta ? meta.replace('peek-card-stack">', 'peek-card-stack" data-vt-meta>') : ""}
  ${link ? link.replace('peek-card-link">', 'peek-card-link" data-vt-footer>') : ""}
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

async function loadProjects() {
    const mount = document.querySelector("#projects-mount");
    if (!mount) return;

    try {
        const rawProjects = await fetchProjectSources();
        const data = rawProjects.map(normalizeProject).filter(Boolean);

        data.forEach((project, i) => projectRegistry.set(String(i), project));
        mount.innerHTML = data.map((project, i) => triggerHtml(project, i)).join("");
    } catch (err) {
        console.error("Failed to load projects:", err);
        mount.innerHTML = `<p class="peek-error">Projects could not be loaded.</p>`;
    }
}

const projectRegistry = new Map();

function openWindowFor(project, opener) {
    openProjectWindow({
        title: escapeHtml(project.title),
        address: escapeHtml(windowAddress(project)),
        company: windowCompany(project),
        type: project.projectType || "legacy",
        chrome: windowChrome(project),
        tags: projectTags(project),
        body: detailBody(project),
        colors: project.cardColors,
        opener,
    });
}

document.addEventListener("click", (e) => {
    const trigger = e.target instanceof Element ? e.target.closest("[data-open-window]") : null;
    if (!trigger) return;

    if (e.target.closest("[data-no-modal]")) {
        const url = trigger.dataset.primaryUrl;
        if (url) window.open(url, "_blank", "noopener noreferrer");
        return;
    }

    const project = projectRegistry.get(trigger.dataset.projectIndex);
    if (project) {
        e.preventDefault();
        openWindowFor(project, trigger);
    }
});

loadProjects();
