export function escapeHtml(s) {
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
        .replace(/[^a-z0-9_-]+/g, "_")
        .replace(/^[-_]+|[-_]+$/g, "") || "project";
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

export function cardTextColor(surface) {
    const rgb = parseColorToRgb(surface);
    if (!rgb) return "#fff";

    const linear = (channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = 0.2126 * linear(rgb.r) + 0.7152 * linear(rgb.g) + 0.0722 * linear(rgb.b);
    return luminance > Math.sqrt(1.05 * 0.05) - 0.05 ? "#000" : "#fff";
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
    const palette = raw.colors && typeof raw.colors === "object" && !Array.isArray(raw.colors) ? raw.colors : {};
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


    return {
        primary,
        secondary,
        accent,

        companyBg: company,
        text: textIdle.text,
        muted: textIdle.muted,
        textHover: textHover.text,
        mutedHover: textHover.muted,
        companyText: resolveTextPalette(company).text,
    };
}

export function fromSiteRoot(path) {
    return String(path).trim().replace(/^(?:\.\.?\/)+\/*/, "/");
}

export function projectHref(slug) {
    return `/projects/${encodeURIComponent(slug)}/`;
}

export function projectTypeLabel(type) {
    if (type === "website") return "Website";
    if (type === "ux") return "UX case study";
    if (type === "design-system") return "Design system";
    if (type === "code") return "Code";
    return "Project";
}

function normalizePathWithSlug(input, slug) {
    if (!input) return "";
    const s = String(input).trim();
    if (!s) return "";
    if (/^(https?:)?\/\//i.test(s)) return s;
    if (s.startsWith("/")) return s;
    if (s.startsWith("./") || s.startsWith("../")) return fromSiteRoot(s);
    if (!slug) return s;
    return `/assets/projects/${slug}/${s}`;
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

export function tagChips(values, { max = 0 } = {}) {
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

export function projectTags(p, options) {
    if (p.projectType === "code") {
        return tagChips([p.primaryLanguage, ...(Array.isArray(p.libraries) ? p.libraries : asUrlArray(p.libraries))].filter(Boolean), options);
    }
    return tagChips(p.stack, options);
}

const CARD_TEXT_FIELDS = {
    website: { subtitle: ["tagline", "description"], summary: ["solution", "problem", "description"] },
    ux: { subtitle: ["role", "challenge"], summary: ["challenge", "keyInsight", "description"] },
    code: { subtitle: ["primaryLanguage", "hardestPart"], summary: ["problem", "impact", "description", "hardestPart"] },
    "design-system": { subtitle: ["tagline", "overview"], summary: ["overview", "description", "guidelines"] },
};

function cardText(project, fields, accept) {
    for (const field of fields) {
        const value = project[field];
        if (typeof value !== "string") continue;
        const text = value.trim();
        if (text && (!accept || accept(text))) return text;
    }
    return "";
}

export function cardSubtitle(project) {
    const fields = CARD_TEXT_FIELDS[project.projectType]?.subtitle ?? ["description", "tagline"];
    return cardText(project, fields);
}

export function cardSummary(project, subtitle = cardSubtitle(project)) {
    const fields = CARD_TEXT_FIELDS[project.projectType]?.summary ?? ["description", "overview", "problem"];
    const compare = (text) => text.toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
    const subtitleText = compare(subtitle);
    return cardText(project, ["summary", ...fields], (text) => compare(text) !== subtitleText);
}

function asUrlArray(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    return String(val)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

export function normalizeProject(raw, { useHeroAsLogo = true } = {}) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const slug = raw.slug ? slugify(raw.slug) : slugify(raw.title);
    const normalized = { ...raw, slug, cardColors: resolveCardColors(raw) };

    const logo = normalized.logoImage || (useHeroAsLogo ? normalized.heroImage : "");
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
