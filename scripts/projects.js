import { cardSubtitle, cardSummary, cardTextColor, escapeHtml, normalizeProject, projectHref, projectTags, projectTypeLabel } from "./project-data.mjs";

function cardHtml(project) {
    const sub = cardSubtitle(project);
    const summary = cardSummary(project, sub);
    const titleId = `project-card-${project.slug}`;
    const summaryId = `project-summary-${project.slug}`;
    const descriptionAttr = summary ? ` aria-describedby="${summaryId}"` : "";
    const tags = projectTags(project, { max: 3 });
    const meta = tags ? `<div class="peek-card-meta">${tags}</div>` : "";

    const { primary, secondary, accent } = project.cardColors;
    const surface = primary || secondary;
    const hoverSurface = secondary || surface;
    const style = [
        ["--project-card-primary", surface],
        ["--project-card-secondary", hoverSurface],
        ["--project-card-accent", accent],
        ["--project-card-text", cardTextColor(surface)],
        ["--project-card-text-hover", cardTextColor(hoverSurface)],
    ].filter(([, value]) => value).map(([name, value]) => `${name}:${value}`).join(";");
    const media = project.logoImage
        ? `<div class="peek-card-media" aria-hidden="true">
            <img class="peek-card-logo" src="${escapeHtml(project.logoImage)}" alt="" loading="lazy" decoding="async" />
          </div>`
        : "";

    return `
<li><a class="peek-card-trigger${media ? "" : " peek-card-trigger--text-only"}" href="${projectHref(project.slug)}" aria-labelledby="${titleId}"${descriptionAttr} style="${escapeHtml(style)}">
  ${media}
  <div class="peek-card-body">
    <span class="peek-card-type">${projectTypeLabel(project.projectType)}</span>
    <span class="peek-card-title" id="${titleId}">${escapeHtml(project.title)}</span>
    ${sub ? `<span class="peek-card-sub">${escapeHtml(sub)}</span>` : ""}
    ${meta}
  </div>
  ${summary ? `<p class="peek-card-summary" id="${summaryId}">${escapeHtml(summary)}</p>` : ""}
  <span class="peek-card-arrow" aria-hidden="true">→</span>
</a></li>`;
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

    throw new Error(`No project index found (status ${indexResponse.status})`);
}


const projectFilters = [
    ["all", "All"],
  ["website", "Website"],
    ["code", "Code"],
    ["ux", "UX"],
    ["design-system", "Design System"],
];

/* Shared sliding highlight: one absolutely-positioned pill glides behind the
   active button in a filter/tab group instead of each button painting its own. */
export function ensureIndicator(group) {
    let indicator = group.querySelector(".tab-indicator");
    if (!indicator) {
        indicator = document.createElement("span");
        indicator.className = "tab-indicator";
        indicator.setAttribute("aria-hidden", "true");
        group.append(indicator);
    }
    return indicator;
}

export function moveIndicator(group, target) {
    if (!group || !target) return;
    const indicator = ensureIndicator(group);
    indicator.style.width = `${target.offsetWidth}px`;
    indicator.style.height = `${target.offsetHeight}px`;
    indicator.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
    // Enable the glide only after the first placement so it never animates from 0,0.
    requestAnimationFrame(() => group.classList.add("indicator-ready"));
}

export function trackIndicator(group, move) {
    if ("ResizeObserver" in window) new ResizeObserver(move).observe(group);
    else window.addEventListener("resize", move);
    document.fonts?.ready?.then(move).catch(() => {});
}

function setupProjectFilters(group, list, projects, status) {
    if (!group || !projects.length) return;
    const available = new Set(projects.map((project) => project.projectType));
    const rows = Array.from(list.children);
    const visibleFilters = projectFilters.filter(([type]) => type === "all" || available.has(type));
    const buttons = visibleFilters.map(([type, label]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "project-filter";
        button.textContent = label;
        button.setAttribute("aria-controls", list.id);
        button.setAttribute("aria-pressed", String(type === "all"));
        button.addEventListener("click", () => {
            if (button.getAttribute("aria-pressed") === "true") return;
            let count = 0;
            rows.forEach((row, i) => {
                const show = type === "all" || projects[i].projectType === type;
                row.hidden = !show;
                if (show) count++;
            });
            buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
            moveIndicator(group, button);
            status.textContent = `${label}: ${count} ${count === 1 ? "project" : "projects"} shown.`;
        });
        return button;
    });
    group.replaceChildren(...buttons);
    group.hidden = false;
    moveIndicator(group, group.querySelector('[aria-pressed="true"]'));
    trackIndicator(group, () => moveIndicator(group, group.querySelector('[aria-pressed="true"]')));
}

let loadedProjects = [];

async function loadProjects() {
    const mount = document.querySelector("#projects-mount");
    if (!mount) return;

    try {
        const rawProjects = await fetchProjectSources();
        const data = rawProjects.map((raw) => normalizeProject(raw, { useHeroAsLogo: false })).filter(Boolean);
        loadedProjects = data;

        mount.innerHTML = data.length
            ? `<p class="project-filter-status" role="status"></p><ul id="project-list" class="project-list" role="list">${data.map(cardHtml).join("")}</ul>`
            : `<p>No projects to show.</p>`;
        setupProjectFilters(document.getElementById("project-filters"), mount.querySelector("#project-list"), data, mount.querySelector("[role=status]"));
        document.dispatchEvent(new CustomEvent("projects:ready", { detail: { projects: data } }));
    } catch (err) {
        console.error("Failed to load projects:", err);
        mount.innerHTML = `<p class="peek-error">Projects could not be loaded.</p>`;
        document.dispatchEvent(new CustomEvent("projects:ready", { detail: { projects: [] } }));
    }
}

export function getLoadedProjects() {
    return loadedProjects.slice();
}

loadProjects();
