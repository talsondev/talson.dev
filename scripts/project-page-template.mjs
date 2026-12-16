import { cardTextColor, escapeHtml, fromSiteRoot, projectTags, projectTypeLabel, tagChips } from "./project-data.mjs";

function section(label, body, className = "") {
    if (!body) return "";
    return `<section class="project-section${className ? ` ${className}` : ""}">
    <h2>${escapeHtml(label)}</h2>
    ${body}
</section>`;
}

function paragraphs(text) {
    if (!text) return "";
    return `<p>${escapeHtml(text).replaceAll("\n\n", "</p><p>").replaceAll("\n", "<br>")}</p>`;
}

function listRow(label, value) {
    const display = Array.isArray(value) ? value.join(", ") : value;
    return display ? `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(display)}</dd></div>` : "";
}

function details(rows) {
    const body = rows.map(([label, value]) => listRow(label, value)).join("");
    return body ? `<dl class="project-facts">${body}</dl>` : "";
}

/* Only link URL-shaped values; the data also contains placeholder text. */
function linkRow(label, url) {
    if (!/^(https?:\/\/|\/|\.\.?\/)/i.test(String(url || "").trim())) return "";
    return `<li><a class="project-link" href="${escapeHtml(fromSiteRoot(url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} <span aria-hidden="true">↗</span></a></li>`;
}

function actionLinks(items) {
    const rows = items.map(([label, url]) => linkRow(label, url)).join("");
    return rows ? `<ul class="project-actions">${rows}</ul>` : "";
}

function galleryBlock(urls) {
    if (!urls?.length) return "";
    return `<ul class="project-gallery">${urls.map((url, i) =>
        `<li><img src="${escapeHtml(url)}" alt="Project screenshot ${i + 1}" loading="lazy" decoding="async"></li>`
    ).join("")}</ul>`;
}

function snippet({ label, language, code }) {
    label = escapeHtml(label);
    const escapedCode = escapeHtml(code).replace(/[ \t]+$/gm, (whitespace) =>
        whitespace.replaceAll(" ", "&#32;").replaceAll("\t", "&#9;")
    );
    return `<figure class="project-snippet">
    <figcaption>
        <span>${label}</span>${language ? `\n        <small>${escapeHtml(language)}</small>` : ""}
        <button type="button" data-copy-snippet aria-label="Copy ${label}" hidden>Copy</button>
    </figcaption>
    <pre tabindex="0"><code>${escapedCode}</code></pre>
</figure>`;
}

function snippetBlocks(p) {
    const snippets = Array.isArray(p.snippets) ? p.snippets.filter((s) => s && s.code) : [];
    return snippets.map((s, i) => snippet({ ...s, label: s.label || `Snippet ${i + 1}` })).join("");
}

function mediaElement(p) {
    const image = escapeHtml(p.heroBackgroundImage);
    if (p.heroBackgroundVideo) {
        return `<video controls playsinline preload="none"${image ? ` poster="${image}"` : ""} src="${escapeHtml(p.heroBackgroundVideo)}" aria-label="Recorded preview of ${escapeHtml(p.title)}"></video>`;
    }
    return image ? `<img src="${image}" alt="Preview of ${escapeHtml(p.title)}" decoding="async">` : "";
}

function preview(p, label) {
    const media = mediaElement(p);
    return media ? `<figure class="project-preview">
    <figcaption>${escapeHtml(label)}</figcaption>
    ${media}
</figure>` : "";
}

function pageIntro(p, { subtitle, meta = [], actions = [], tags = "" } = {}) {
    const colors = p.cardColors;
    const logoColors = colors.companyBg
        ? ` style="--project-logo-bg:${escapeHtml(colors.companyBg)};--project-logo-text:${escapeHtml(colors.companyText)}"`
        : "";
    const company = p.company && p.company !== p.title ? `<span>${escapeHtml(p.company)}</span>` : "";
    const logo = p.logoImage ? `<img src="${escapeHtml(p.logoImage)}" alt="" decoding="async">` : "";
    const elements = [
        `<p class="project-eyebrow">${projectTypeLabel(p.projectType)}${meta.filter(Boolean).map((value) => ` · ${escapeHtml(value)}`).join("")}</p>`,
        `<h1>${escapeHtml(p.title)}</h1>`,
        subtitle ? `<p class="project-subtitle">${escapeHtml(subtitle)}</p>` : "",
        logo || company ? `<div class="project-brand"${logoColors}>${logo}${company}</div>` : "",
        tags,
        actionLinks(actions),
    ];
    return `<header class="project-intro">
    ${elements.filter(Boolean).join("\n    ")}
</header>`;
}

function websiteLayout(p) {
    return ["showcase", "e-commerce", "landingpage"].includes(p.websiteLayout) ? p.websiteLayout : "showcase";
}

function websiteFacts(p) {
    return section("Project details", details([
        ["Client", p.company], ["Status", p.status], ["Industry", p.category],
        ["Deployment", p.deployment], ["Completed", p.completionDate],
    ]));
}

function websiteFeatures(items) {
    const features = Array.isArray(items) ? items.filter(Boolean) : [];
    return features.length ? `<ul class="website-features" role="list">${features.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "";
}

function renderWebsite(p) {
    const layout = websiteLayout(p);
    const liveLabel = layout === "e-commerce" ? "Visit storefront"
        : layout === "landingpage" ? p.callToAction || "Visit website"
        : "Live site";
    const actions = [[liveLabel, p.liveUrl], ["Source code", p.githubLink]];
    const intro = pageIntro(p, { subtitle: p.tagline || p.summary || p.description, meta: [p.status], actions });
    const sitePreview = preview(p, p.heroBackgroundVideo ? "Recorded site walkthrough" : "Site preview");
    const context = section("The problem", paragraphs(p.problem));
    const outcome = section("Outcome", paragraphs(p.impact));
    const gallery = section("Gallery", galleryBlock(p.gallery));
    const stack = section("Tech stack", tagChips(p.stack));
    const features = section("Key features", websiteFeatures(p.keyFeatures));

    if (layout === "e-commerce") {
        const hasStoreFeatures = list(p.commerceFeatures).some(Boolean);
        return [
            `<div class="website-hero website-hero--store">${intro}${sitePreview}</div>`,
            section("Commerce metrics", studyFacts(p.commerceMetrics, "study-findings"), "website-metrics"),
            section("Storefront & commerce", websiteFeatures(hasStoreFeatures ? p.commerceFeatures : p.keyFeatures)),
            section("Building the store", paragraphs(p.solution)), context, outcome, gallery,
            hasStoreFeatures ? features : "", stack, websiteFacts(p),
        ].join("\n");
    }

    if (layout === "landingpage") {
        const art = `<div class="website-hero-art" aria-hidden="true"><span></span><span></span><span></span></div>`;
        return [`<div class="website-hero website-hero--landing">${art}${intro}</div>`, sitePreview, features,
            section("How it came together", paragraphs(p.solution)), context, outcome, gallery, stack, websiteFacts(p),
            section("Explore the site", actionLinks(actions), "website-end-cta")].join("\n");
    }

    const story = [context, section("The approach", paragraphs(p.solution))].join("");
    return [intro, sitePreview, story ? `<div class="website-story">${story}</div>` : "", outcome, gallery,
        features, stack, websiteFacts(p)].join("\n");
}

function studySection(label, body) {
    return body ? section(label, `<div class="project-section-body">${body}</div>`) : "";
}

function studyFigures(images) {
    return images.filter((image) => image?.src).map((image) => {
        const sized = Number.isInteger(image.width) && image.width > 0 && Number.isInteger(image.height) && image.height > 0;
        return `<figure class="study-figure">
    <img src="${escapeHtml(fromSiteRoot(image.src))}" alt="${escapeHtml(image.alt)}"${sized ? ` width="${image.width}" height="${image.height}"` : ""} loading="lazy" decoding="async">
    ${image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : ""}
</figure>`;
    }).join("\n");
}

function studyFacts(items, className) {
    const facts = list(items).filter((item) => item?.label && item.value);
    return facts.length ? `<ul class="${className}" role="list">${facts.map(({ value, label }) =>
        `<li><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></li>`
    ).join("")}</ul>` : "";
}

function list(value) {
    return Array.isArray(value) ? value : [];
}

function designCaseStudy(p) {
    const processBits = [["Persona", p.persona], ["Key insight", p.keyInsight]]
        .filter(([, text]) => text)
        .map(([title, text]) => `<div><h3>${title}</h3>${paragraphs(text)}</div>`)
        .join("");

    const study = p.caseStudy || {};
    const summary = p.summary || p.tagline;
    const overview = paragraphs(study.overview || p.description);
    const research = [
        paragraphs(p.usabilityResults),
        studyFacts(study.findings, "study-findings"),
        processBits ? `<div class="project-research">${processBits}</div>` : "",
        tagChips(p.methods),
    ].join("");
    const stages = list(study.stages).filter((stage) => stage?.title).map((stage) => {
        const images = list(stage.images);
        const figures = studyFigures(images);
        return `<div class="study-stage"><h3>${escapeHtml(stage.title)}</h3>${paragraphs(stage.body)}${figures ? `<div class="study-artifacts${images.length > 1 ? " study-artifacts--grid" : ""}">${figures}</div>` : ""}</div>`;
    }).join("\n");
    const nextSteps = list(study.nextSteps).filter(Boolean);
    const credit = study.credit;
    const spotlight = p.heroBackgroundImage && !p.heroBackgroundVideo
        ? `<figure class="project-preview study-hero"><img src="${escapeHtml(p.heroBackgroundImage)}" alt="${escapeHtml(study.heroAlt || `Preview of ${p.title}`)}"${Number.isInteger(study.heroWidth) && Number.isInteger(study.heroHeight) ? ` width="${study.heroWidth}" height="${study.heroHeight}"` : ""} decoding="async" fetchpriority="high"></figure>`
        : preview(p, "Recorded prototype walkthrough");

    return [
        `<header class="study-intro">
    <p class="project-eyebrow">UX case study${study.year ? ` · ${escapeHtml(study.year)}` : ""}</p>
    <h1>${escapeHtml(p.title)}</h1>
    <div class="study-lede">
        ${study.headline ? `<p class="study-headline">${escapeHtml(study.headline)}</p>` : ""}
        ${paragraphs(summary)}
        ${actionLinks([["Prototype", p.prototypes], ["Wireframes", p.wireframes], ["User flow", p.userFlow], ["Style guide", p.styleGuide]])}
    </div>
    ${details([["Client", p.company], ["Role", p.role], ["Duration", p.duration], ["Industry", study.industry], ["Tools", study.tools]])}
</header>`,
        spotlight,
        studySection("Overview", overview),
        studySection("The challenge", paragraphs(p.challenge)),
        studySection("User research", research),
        studySection("Feature priorities", studyFacts(study.priorities, "study-priorities")),
        studySection("From flow to prototype", stages),
        studySection("The outcome", paragraphs(p.designChanges)),
        studySection(study.metricLabel || "Impact", paragraphs(p.metric)),
        studySection("Accessibility", paragraphs(p.accessibility)),
        studySection("What we’d test next", nextSteps.length ? `<ul class="study-next">${nextSteps.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""),
        credit ? `<aside class="study-credit">${paragraphs(credit.note)}${actionLinks([[credit.label || "Case study source", credit.url]])}</aside>` : "",
    ].join("\n");
}

/* The original collection's folders, file metadata and snippets, with native selection. */
function collectionExplorer(p) {
    const folders = (Array.isArray(p.collection) ? p.collection : []).filter((f) => f && f.name);
    return folders.map((folder, fi) => {
        const files = (Array.isArray(folder.files) ? folder.files : []).filter((f) => f && f.name);
        const fileDetails = files.map((file, si) => `<details class="project-file" name="project-folder-${fi}"${fi === 0 && si === 0 ? " open" : ""}>
    <summary>${escapeHtml(file.name)}${file.language ? ` <small>${escapeHtml(file.language)}</small>` : ""}</summary>${file.description ? `\n    ${paragraphs(file.description)}` : ""}${file.code ? `\n    ${snippet({ ...file, label: file.name })}` : ""}
</details>`).join("\n");
        return `<details class="project-folder" name="project-collection"${fi === 0 ? " open" : ""}>
    <summary>${escapeHtml(folder.name)} <small>${files.length} ${files.length === 1 ? "file" : "files"}</small></summary>${folder.description ? `\n    ${paragraphs(folder.description)}` : ""}
    ${fileDetails || "<p>Empty folder</p>"}
</details>`;
    }).join("\n");
}

function designSystemDocs(p) {
    const principles = Array.isArray(p.principles) && p.principles.length
        ? `<ul>${p.principles.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`
        : "";
    return [
        pageIntro(p, {
            subtitle: p.tagline,
            meta: [p.version ? `v${String(p.version).replace(/^v/i, "")}` : "", p.status],
            actions: [["Documentation", p.docsUrl], ["Source code", p.repoUrl]],
            tags: tagChips(p.stack),
        }),
        preview(p, "Design system preview"),
        section("Overview", paragraphs(p.overview || p.problem)),
        section("Principles", principles),
        section("Foundations", tagChips(p.foundations)),
        section("Collection", collectionExplorer(p)),
        section("Patterns", snippetBlocks(p)),
        section("Guidelines", paragraphs(p.guidelines)),
    ].join("\n");
}

/* Design & UX template: research case studies and design-system documentation. */
function renderDesign(p) {
    return p.projectType === "design-system" ? designSystemDocs(p) : designCaseStudy(p);
}

/* Code template: repository, implementation and copyable snippets. */
function renderCode(p) {
    const install = p.installCommand
        ? snippet({ label: "Install command", language: "shell", code: p.installCommand })
        : "";
    const subtitle = p.summary ? `<p class="project-subtitle">${escapeHtml(p.summary)}</p>` : "";
    return `<article class="repo-readme">
    <div class="repo-readme-tab">README.md</div>
    <div class="repo-readme-body">
        <header class="repo-readme-header">
            <p class="project-eyebrow">Code repository${p.primaryLanguage ? ` · ${escapeHtml(p.primaryLanguage)}` : ""}</p>
            <h1>${escapeHtml(p.title)}</h1>
            ${subtitle}
            ${projectTags(p)}
            ${actionLinks([["Source code", p.repoUrl], ["Live demo", p.demoLink]])}
        </header>
        ${[
            section("About", paragraphs(p.problem || p.hardestPart)),
            preview(p, "Project preview"),
            section("Getting started", details([["Prerequisites", p.prerequisites], ["Environment", p.environment]]) + install),
            section("Architecture & decisions", paragraphs([p.role, p.decisions || p.architecture].filter(Boolean).join("\n\n"))),
            section("Code examples", snippetBlocks(p)),
            section("Impact", paragraphs(p.impact || p.perfSecurity)),
            section("Notes", paragraphs([p.lessonsLearned, p.futureImprovements].filter(Boolean).join("\n\n"))),
        ].join("\n")}
    </div>
</article>`;
}

function renderLegacy(p) {
    return [
        pageIntro(p, { actions: [["Project link", p.link]], tags: tagChips(p.stack) }),
        preview(p, "Project preview"),
        section("About", paragraphs(p.description)),
    ].join("\n");
}

export const GENERATED_MARKER = "<!-- Generated by npm run build:projects; edit the project JSON or template instead. -->";

export function renderProjectPage(p) {
    let layout = "website";
    let render = renderLegacy;
    if (p.projectType === "website") {
        render = renderWebsite;
    } else if (p.projectType === "ux" || p.projectType === "design-system") {
        layout = "design";
        render = renderDesign;
    } else if (p.projectType === "code") {
        layout = "code";
        render = renderCode;
    }
    const colors = p.cardColors;
    const paletteSurface = p.projectType === "website" && websiteLayout(p) !== "e-commerce"
        ? colors.secondary || colors.primary : colors.primary || colors.secondary;
    const style = [
        ["--project-primary", colors.primary],
        ["--project-primary-text", colors.primary && cardTextColor(colors.primary)],
        ["--project-secondary", colors.secondary],
        ["--project-surface", paletteSurface],
        ["--project-surface-text", paletteSurface && cardTextColor(paletteSurface)],
        ["--project-accent", colors.accent],
    ].filter(([, value]) => value).map(([name, value]) => `${name}:${value}`).join(";");
    const variant = p.projectType === "website" ? ` project-page--${websiteLayout(p)}`
        : p.projectType === "ux" ? " project-page--case-study" : "";
    const content = render(p);
    const copyable = content.includes(" data-copy-snippet ");
    return `<!doctype html>
${GENERATED_MARKER}
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(p.title)} | Projects | talson.dev</title>
    <script src="/scripts/project-transitions.js"></script>
    <link rel="icon" type="image/svg+xml" href="/assets/TALSON-01.svg">
    <link rel="stylesheet" href="/styles/global.css">
    <link rel="stylesheet" href="/styles/fonts.css">
    <link rel="stylesheet" href="/styles/project-pages.css">
    <script defer src="/scripts/project-page.js"></script>
</head>
<body class="project-page project-page--${layout}${variant}"${style ? ` style="${escapeHtml(style)}"` : ""}>
    <nav class="project-nav" aria-label="Portfolio">
        <a href="/#projects"><span aria-hidden="true">←</span> Back to projects</a>
        <a href="/">talson.dev</a>
    </nav>
    <main class="project-main">
${content}
    </main>${copyable ? '\n    <p class="project-sr-only" role="status" data-copy-status></p>' : ""}
</body>
</html>
`;
}
