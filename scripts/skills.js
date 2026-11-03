import { getLoadedProjects, openProjectBySlug } from "./projects.js";

const SKILLS_URL = "./data/skills.json";

/** Normalize stack / method tokens for matching. */
function tokensOf(project) {
    const out = new Set();
    const push = (v) => {
        String(v || "")
            .toLowerCase()
            .split(/[^a-z0-9.+#]+/i)
            .filter(Boolean)
            .forEach((t) => out.add(t));
    };

    [
        project.primaryLanguage,
        ...(Array.isArray(project.stack) ? project.stack : []),
        ...(Array.isArray(project.libraries) ? project.libraries : []),
        ...(Array.isArray(project.methods) ? project.methods : []),
        ...(Array.isArray(project.keyFeatures) ? project.keyFeatures : []),
        project.accessibility,
        project.deployment,
        project.projectType,
    ].forEach(push);

    // Aliases so skills.json keywords can stay short
    if (out.has("js")) out.add("javascript");
    if (out.has("javascript")) out.add("js");
    if (out.has("ts")) out.add("typescript");
    if (out.has("typescript")) out.add("ts");
    if (out.has("tailwindcss")) out.add("tailwind");
    if (out.has("tailwind")) out.add("tailwindcss");
    if (out.has("postgresql") || out.has("postgres")) out.add("sql");
    if (out.has("prisma")) out.add("sql");
    if (out.has("scss") || out.has("sass")) out.add("css");
    if (out.has("motion.dev") || out.has("motion")) {
        out.add("motion");
        out.add("animation");
    }
    if (out.has("gsap")) out.add("animation");
    if (out.has("wireframing")) out.add("wireframe");
    if (out.has("prototyping")) out.add("prototype");
    if (out.has("html5")) out.add("html");
    if (out.has("css3")) out.add("css");

    return out;
}

function hasAny(tokens, list) {
    return (list || []).some((t) => tokens.has(String(t).toLowerCase()));
}

function formatYears(years) {
    if (years == null || years === "") return "";
    if (typeof years === "number") {
        return `${years} Year${years === 1 ? "" : "s"}`;
    }
    const s = String(years).trim();
    if (/^\d+(\.\d+)?$/.test(s)) {
        const n = Number(s);
        return `${n} Year${n === 1 ? "" : "s"}`;
    }
    return s;
}

/**
 * Automatic project linking (all optional in skills.json):
 * - keywords: match stack / libraries / methods / language tokens
 * - types: match project.projectType
 * - slugs: always include these project slugs
 * - fields: include if project has a truthy value on any listed field
 * - excludeSlugs: never include these
 */
function projectMatchesSkill(project, skill, tokens) {
    const exclude = new Set((skill.excludeSlugs || []).map(String));
    if (project.slug && exclude.has(project.slug)) return false;

    if (project.slug && (skill.slugs || []).includes(project.slug)) return true;

    if ((skill.keywords || []).length && hasAny(tokens, skill.keywords)) return true;

    if ((skill.types || []).length && skill.types.includes(project.projectType)) return true;

    if ((skill.fields || []).some((f) => {
        const v = project[f];
        if (Array.isArray(v)) return v.length > 0;
        return Boolean(v) && !/^(placeholder|styleguideurls)$/i.test(String(v).trim());
    })) {
        return true;
    }

    return false;
}

function shortTitle(project) {
    const t = String(project.title || project.slug || "Project");
    const presets = {
        "sem4-cprg-security": "Auth & RBAC",
        "eia-armario": "Armario",
        talson_dev: "talson.dev",
        spectrum: "Spectrum",
        "casa-ridge": "Casa Ridge",
        lygasco: "Lygas Co",
        kevduit: "Kevduit",
    };
    if (presets[project.slug]) return presets[project.slug];
    if (t.length > 22) return `${t.slice(0, 20).trimEnd()}…`;
    return t;
}

function escapeHtml(s) {
    return String(s ?? "")
        .replaceAll("&", "\u0026amp;")
        .replaceAll("<", "\u0026lt;")
        .replaceAll(">", "\u0026gt;")
        .replaceAll('"', "\u0026quot;");
}

function projectsForSkill(skill, projects) {
    return projects.filter((p) => projectMatchesSkill(p, skill, tokensOf(p)));
}

function renderSkillRow(skill, projects) {
    const related = projectsForSkill(skill, projects);
    const years = formatYears(skill.years);
    const chips = related.length
        ? related
              .map(
                  (p) =>
                      `<button type="button" class="skill-project" data-open-project-slug="${escapeHtml(p.slug)}" title="Open ${escapeHtml(p.title)}">${escapeHtml(shortTitle(p))}</button>`
              )
              .join("")
        : `<span class="skill-project-empty">No linked projects yet</span>`;

    return `<li class="skill-row">
  <div class="skill-row-main">
    <strong class="skill-name">${escapeHtml(skill.name)}</strong>
    ${years ? `<span class="skill-years">${escapeHtml(years)}</span>` : ""}
  </div>
  <div class="skill-projects" aria-label="Projects using ${escapeHtml(skill.name)}">${chips}</div>
</li>`;
}

function renderShell(root, data) {
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const intro = root.querySelector(".experience-intro");
    if (intro && data.intro) intro.textContent = data.intro;

    let tabsEl = root.querySelector(".skills-tabs");
    let panelsEl = root.querySelector(".skills-panels");

    if (!tabsEl) {
        tabsEl = document.createElement("div");
        tabsEl.className = "skills-tabs";
        tabsEl.setAttribute("role", "tablist");
        tabsEl.setAttribute("aria-label", "Skill categories");
        root.appendChild(tabsEl);
    }
    if (!panelsEl) {
        panelsEl = document.createElement("div");
        panelsEl.className = "skills-panels";
        root.appendChild(panelsEl);
    }

    tabsEl.innerHTML = categories
        .map((cat, i) => {
            const id = cat.id || `cat-${i}`;
            const label = cat.label || id;
            const active = i === 0;
            return `<button type="button" class="skills-tab${active ? " is-active" : ""}" role="tab"
        id="skills-tab-${escapeHtml(id)}"
        aria-selected="${active ? "true" : "false"}"
        aria-controls="skills-panel-${escapeHtml(id)}"
        data-skills-tab="${escapeHtml(id)}"
        tabindex="${active ? "0" : "-1"}">${escapeHtml(label)}</button>`;
        })
        .join("");

    panelsEl.innerHTML = categories
        .map((cat, i) => {
            const id = cat.id || `cat-${i}`;
            const active = i === 0;
            return `<div class="skills-panel${active ? " is-active" : ""}" role="tabpanel"
        id="skills-panel-${escapeHtml(id)}"
        aria-labelledby="skills-tab-${escapeHtml(id)}"
        data-skills-panel="${escapeHtml(id)}"
        ${active ? "" : "hidden"}>
        <ul class="skills-list" data-skills-list="${escapeHtml(id)}"></ul>
      </div>`;
        })
        .join("");
}

function renderLists(data, projects) {
    const categories = Array.isArray(data.categories) ? data.categories : [];
    for (const cat of categories) {
        const list = document.querySelector(`[data-skills-list="${cat.id}"]`);
        if (!list) continue;
        const skills = Array.isArray(cat.skills) ? cat.skills : [];
        list.innerHTML = skills.map((s) => renderSkillRow(s, projects)).join("");
    }
}

function activateTab(root, tabId) {
    root.querySelectorAll("[data-skills-tab]").forEach((tab) => {
        const on = tab.dataset.skillsTab === tabId;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
    });

    root.querySelectorAll("[data-skills-panel]").forEach((panel) => {
        const on = panel.dataset.skillsPanel === tabId;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
    });
}

function initTabs(root) {
    root.querySelector(".skills-tabs")?.addEventListener("click", (e) => {
        const tab = e.target instanceof Element ? e.target.closest("[data-skills-tab]") : null;
        if (!tab) return;
        activateTab(root, tab.dataset.skillsTab);
    });

    root.querySelector(".skills-tabs")?.addEventListener("keydown", (e) => {
        const tabs = [...root.querySelectorAll("[data-skills-tab]")];
        const order = tabs.map((t) => t.dataset.skillsTab);
        const current = root.querySelector(".skills-tab.is-active")?.dataset.skillsTab;
        const i = order.indexOf(current);
        if (i < 0) return;

        let next = i;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % order.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + order.length) % order.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = order.length - 1;
        else return;

        e.preventDefault();
        activateTab(root, order[next]);
        tabs.find((t) => t.dataset.skillsTab === order[next])?.focus();
    });
}

function initProjectChips(root) {
    root.addEventListener("click", (e) => {
        const btn = e.target instanceof Element ? e.target.closest("[data-open-project-slug]") : null;
        if (!btn) return;
        e.preventDefault();
        const slug = btn.getAttribute("data-open-project-slug");
        if (!slug) return;
        if (openProjectBySlug(slug, btn)) {
            document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    });
}

async function loadSkillsConfig() {
    const res = await fetch(SKILLS_URL);
    if (!res.ok) throw new Error(`Failed loading skills.json: ${res.status}`);
    return res.json();
}

async function initSkills() {
    const root = document.querySelector("[data-skills]");
    if (!root) return;

    let data;
    try {
        data = await loadSkillsConfig();
    } catch (err) {
        console.error(err);
        const intro = root.querySelector(".experience-intro");
        if (intro) intro.textContent = "Skills could not be loaded.";
        return;
    }

    renderShell(root, data);
    initTabs(root);
    initProjectChips(root);

    const paint = () => renderLists(data, getLoadedProjects());
    paint();
    document.addEventListener("projects:ready", paint);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSkills);
} else {
    initSkills();
}
