import { useMemo, useState } from "react";

const fieldConfig = {
  website: [
    { name: "title", placeholder: "Project Title *", type: "input" },
    { name: "slug", placeholder: "Slug (optional, e.g. talson_dev)", type: "input" },
    { name: "company", placeholder: "Company/Client", type: "input" },
    { name: "status", placeholder: "Status (Live, In-Dev)", type: "input" },
    { name: "liveUrl", placeholder: "Live URL", type: "input" },
    { name: "tagline", placeholder: "Short Tagline", type: "input" },
    { name: "problem", placeholder: "The Problem", type: "textarea" },
    { name: "solution", placeholder: "The Solution", type: "textarea" },
    { name: "stack", placeholder: "Stack (comma separated)", type: "input" },
    { name: "keyFeatures", placeholder: "Key Features (comma separated)", type: "input" },
    { name: "deployment", placeholder: "Deployment (e.g. Vercel)", type: "input" },
    { name: "logoImage", placeholder: "Logo image path (e.g. logo.webp)", type: "input" },
    { name: "heroBackgroundImage", placeholder: "Site preview image path (e.g. hero.webp)", type: "input" },
    { name: "heroBackgroundVideo", placeholder: "Site preview video path (e.g. hero.mp4)", type: "input" },
    { name: "gallery", placeholder: "Gallery image paths (comma separated)", type: "textarea" },
    { name: "colorPrimary", placeholder: "Primary color (e.g. #767676)", type: "input" },
    { name: "colorSecondary", placeholder: "Secondary color (e.g. #1e1e1e)", type: "input" },
    { name: "colorAccent", placeholder: "Accent color (e.g. #ff6f1c)", type: "input" },
    { name: "colorCompany", placeholder: "Company band color (e.g. #f5f1ea)", type: "input" },
    { name: "category", placeholder: "Industry Category", type: "input" },
    { name: "completionDate", placeholder: "Completion Date", type: "input" },
    { name: "githubLink", placeholder: "GitHub Link", type: "input" },
  ],
  ux: [
    { name: "title", placeholder: "Project Title *", type: "input" },
    { name: "slug", placeholder: "Slug (optional, e.g. eia-armario)", type: "input" },
    { name: "company", placeholder: "Company / Program", type: "input" },
    { name: "role", placeholder: "Your Role", type: "input" },
    { name: "duration", placeholder: "Duration", type: "input" },
    { name: "challenge", placeholder: "The Challenge", type: "textarea" },
    { name: "methods", placeholder: "Methods used (comma separated)", type: "input" },
    { name: "persona", placeholder: "Target Persona", type: "input" },
    { name: "keyInsight", placeholder: "Key Insight", type: "textarea" },
    { name: "usabilityResults", placeholder: "Usability / Research Results", type: "textarea" },
    { name: "designChanges", placeholder: "Design Changes", type: "textarea" },
    { name: "metric", placeholder: "Key Success Metric", type: "input" },
    { name: "userFlow", placeholder: "User Flow URL", type: "input" },
    { name: "wireframes", placeholder: "Wireframes URL", type: "input" },
    { name: "prototypes", placeholder: "Prototype URL", type: "input" },
    { name: "styleGuide", placeholder: "Style Guide URL", type: "input" },
    { name: "accessibility", placeholder: "Accessibility Standards", type: "input" },
    { name: "heroBackgroundImage", placeholder: "Hero image path (optional)", type: "input" },
    { name: "heroBackgroundVideo", placeholder: "Hero video path (optional)", type: "input" },
    { name: "logoImage", placeholder: "Logo image path (optional)", type: "input" },
    { name: "colorPrimary", placeholder: "Primary color (optional)", type: "input" },
    { name: "colorSecondary", placeholder: "Secondary color (optional)", type: "input" },
    { name: "colorAccent", placeholder: "Accent color (optional)", type: "input" },
    { name: "colorCompany", placeholder: "Company band color (optional)", type: "input" },
  ],
  code: [
    { name: "title", placeholder: "Repo Name *", type: "input" },
    { name: "slug", placeholder: "Slug (optional, e.g. sem4-cprg-security)", type: "input" },
    { name: "repoUrl", placeholder: "Repository URL (GitHub)", type: "input" },
    { name: "demoLink", placeholder: "Live Demo URL (Vercel, Netlify, Render...)", type: "input" },
    { name: "problem", placeholder: "The Problem (2-sentence summary)", type: "textarea" },
    { name: "primaryLanguage", placeholder: "Primary Language", type: "input" },
    { name: "libraries", placeholder: "Key Libraries/Frameworks (comma separated)", type: "input" },
    { name: "role", placeholder: "Your Role", type: "input" },
    { name: "decisions", placeholder: "Role & Decisions (why tools, challenges, solutions)", type: "textarea" },
    { name: "impact", placeholder: "Measurable Impact / Results (metrics)", type: "textarea" },
    { name: "snippets", placeholder: "Code snippets — one per block:\nLabel | language\n<code lines>\n---\nLabel2 | language2\n<code2>", type: "textarea" },
    { name: "environment", placeholder: "Dev Environment/Tools", type: "input" },
    { name: "prerequisites", placeholder: "Prerequisites", type: "input" },
    { name: "installCommand", placeholder: "Install Command", type: "textarea" },
    { name: "lessonsLearned", placeholder: "Lessons Learned (optional)", type: "textarea" },
    { name: "futureImprovements", placeholder: "Future Improvements (optional)", type: "textarea" },
    { name: "heroBackgroundImage", placeholder: "Preview image path (optional)", type: "input" },
    { name: "logoImage", placeholder: "Logo image path (optional)", type: "input" },
    { name: "colorPrimary", placeholder: "Primary color (optional)", type: "input" },
    { name: "colorSecondary", placeholder: "Secondary color (optional)", type: "input" },
    { name: "colorAccent", placeholder: "Accent color (optional)", type: "input" },
    { name: "colorCompany", placeholder: "Company band color (optional)", type: "input" },
  ],
  "design-system": [
    { name: "title", placeholder: "Design System Name *", type: "input" },
    { name: "slug", placeholder: "Slug (optional, e.g. talson-ui)", type: "input" },
    { name: "company", placeholder: "Company / Team", type: "input" },
    { name: "status", placeholder: "Status (Live, In-Dev)", type: "input" },
    { name: "version", placeholder: "Version (e.g. 1.0.0)", type: "input" },
    { name: "docsUrl", placeholder: "Documentation / Storybook URL", type: "input" },
    { name: "repoUrl", placeholder: "Repository URL", type: "input" },
    { name: "tagline", placeholder: "Short Tagline", type: "input" },
    { name: "overview", placeholder: "Overview", type: "textarea" },
    { name: "principles", placeholder: "Design Principles (comma separated)", type: "input" },
    { name: "foundations", placeholder: "Foundations / Tokens (comma separated)", type: "input" },
    { name: "stack", placeholder: "Stack (comma separated)", type: "input" },
    { name: "collection", placeholder: "Collection — one folder per block:\nFolder name | folder description\nFile.ext | language | file description\n<code lines>\n---\nFolder2 | description2\nFile2.ext | language2", type: "textarea" },
    { name: "snippets", placeholder: "Code snippets — one per block:\nLabel | language\n<code lines>\n---\nLabel2 | language2\n<code2>", type: "textarea" },
    { name: "guidelines", placeholder: "Usage Guidelines", type: "textarea" },
    { name: "heroBackgroundImage", placeholder: "Preview image path (optional)", type: "input" },
    { name: "logoImage", placeholder: "Logo image path (optional)", type: "input" },
    { name: "colorPrimary", placeholder: "Primary color (optional)", type: "input" },
    { name: "colorSecondary", placeholder: "Secondary color (optional)", type: "input" },
    { name: "colorAccent", placeholder: "Accent color (optional)", type: "input" },
    { name: "colorCompany", placeholder: "Company band color (optional)", type: "input" },
  ],
};

const commaSeparatedFields = [
  "stack",
  "keyFeatures",
  "gallery",
  "methods",
  "libraries",
  "principles",
  "foundations",
];

/* Snippets textarea format: blocks separated by ---, first line "Label | language". */
function parseSnippets(raw) {
  return String(raw || "")
    .replace(/\r/g, "")
    .split(/\n-{3,}\n/)
    .map((block) => {
      const lines = block.split("\n");
      const head = (lines.shift() || "").split("|");
      const label = (head[0] || "").trim();
      const language = (head[1] || "").trim();
      const code = lines.join("\n").trim();
      if (!code) return null;
      return { label: label || "Snippet", language, code };
    })
    .filter(Boolean);
}

/* Collection textarea format: folders separated by ---, first line "Folder | description".
   File lines are "FileName | language | description"; other lines become that file's code. */
function parseCollection(raw) {
  return String(raw || "")
    .replace(/\r/g, "")
    .split(/\n-{3,}\n/)
    .map((block) => {
      const lines = block.split("\n");
      const head = (lines.shift() || "").split("|");
      const name = (head[0] || "").trim();
      const description = (head[1] || "").trim();
      if (!name) return null;

      const files = [];
      lines.forEach((line) => {
        if (line.includes("|")) {
          const parts = line.split("|").map((s) => s.trim());
          files.push({ name: parts[0], language: parts[1] || "", description: parts[2] || "", code: "" });
        } else if (files.length && line.trim()) {
          files[files.length - 1].code = `${files[files.length - 1].code}${files[files.length - 1].code ? "\n" : ""}${line}`;
        }
      });

      return { name, description, files };
    })
    .filter(Boolean);
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "project";
}

function downloadJson(fileName, payload) {
  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(JSON.stringify(payload, null, 2));

  const a = document.createElement("a");
  a.setAttribute("href", dataStr);
  a.setAttribute("download", fileName);
  a.click();
}

export default function ProjectForm() {
  const [projectType, setProjectType] = useState("website");
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({});

  const inferredSlug = useMemo(() => {
    if (!form.title) return "";
    return slugify(form.slug || form.title);
  }, [form.slug, form.title]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleTypeChange = (e) => {
    setProjectType(e.target.value);
    setForm({});
  };

  const handleAdd = () => {
    if (!form.title) return;

    const slug = slugify(form.slug || form.title);
    const newProject = { projectType, slug };

    fieldConfig[projectType].forEach((field) => {
      if (form[field.name]) {
        newProject[field.name] = form[field.name];
      }
    });

    commaSeparatedFields.forEach((field) => {
      if (newProject[field]) {
        newProject[field] = newProject[field]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    });

    if (newProject.snippets) {
      newProject.snippets = parseSnippets(newProject.snippets);
    }

    if (newProject.collection) {
      newProject.collection = parseCollection(newProject.collection);
    }

    setProjects([...projects, newProject]);
    setForm({});
  };

  const exportSingle = (project) => {
    downloadJson(`${project.slug}.json`, project);
  };

  const exportIndex = () => {
    const uniqueFiles = [...new Set(projects.map((p) => `${p.slug}.json`))];
    downloadJson("projects.index.json", { projects: uniqueFiles });
  };

  return (
    <div style={{ maxWidth: "700px", margin: "2rem auto", padding: "1rem", fontFamily: "sans-serif" }}>
      <h2>Add Project</h2>

      <div style={{ display: "flex", gap: "15px", marginBottom: "1.5rem" }}>
        <label>
          <input type="radio" value="website" checked={projectType === "website"} onChange={handleTypeChange} />{" "}
          Standard Website
        </label>
        <label>
          <input type="radio" value="ux" checked={projectType === "ux"} onChange={handleTypeChange} /> UX Case Study
        </label>
        <label>
          <input type="radio" value="code" checked={projectType === "code"} onChange={handleTypeChange} /> Code/Git Repo
        </label>
        <label>
          <input type="radio" value="design-system" checked={projectType === "design-system"} onChange={handleTypeChange} /> Design System
        </label>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {fieldConfig[projectType].map((field) => {
          if (field.type === "textarea") {
            return (
              <textarea
                key={field.name}
                name={field.name}
                placeholder={field.placeholder}
                value={form[field.name] || ""}
                onChange={handleChange}
                style={{ padding: "8px", minHeight: "80px" }}
              />
            );
          }

          return (
            <input
              key={field.name}
              name={field.name}
              placeholder={field.placeholder}
              value={form[field.name] || ""}
              onChange={handleChange}
              style={{ padding: "8px" }}
            />
          );
        })}
      </div>

      <p style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: "#555" }}>
        Output file: <strong>{inferredSlug || "project"}.json</strong>
      </p>

      <button
        onClick={handleAdd}
        style={{ marginTop: "1rem", padding: "10px 15px", cursor: "pointer", background: "#0070f3", color: "white", border: "none", borderRadius: "4px" }}
      >
        Add Project
      </button>

      <h3 style={{ marginTop: "2rem" }}>Preview List</h3>
      {projects.map((p, i) => (
        <div key={i} style={{ border: "1px solid #ddd", padding: "15px", margin: "10px 0", borderRadius: "5px", position: "relative" }}>
          <span style={{ position: "absolute", top: "10px", right: "10px", fontSize: "0.75rem", color: "#888", textTransform: "uppercase" }}>
            {p.projectType}
          </span>

          <h4 style={{ margin: "0 0 8px 0" }}>{p.title}</h4>
          <p style={{ margin: "0 0 8px 0", color: "#666" }}>slug: {p.slug}</p>

          {p.projectType === "website" && (
            <div style={{ fontSize: "0.9rem" }}>
              {p.company && <p><strong>Client:</strong> {p.company}</p>}
              {p.tagline && <p><em>"{p.tagline}"</em></p>}
              {p.stack && <p><strong>Stack:</strong> {p.stack.join(", ")}</p>}
              {p.heroBackgroundVideo && <p><strong>Hero video:</strong> {p.heroBackgroundVideo}</p>}
              {(p.colorPrimary || p.colorSecondary || p.colorAccent) && (
                <p>
                  <strong>Colors:</strong>{" "}
                  {[p.colorPrimary, p.colorSecondary, p.colorAccent].filter(Boolean).join(", ")}
                </p>
              )}
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer">Live URL</a>}
              {p.githubLink && (
                <>
                  {" | "}
                  <a href={p.githubLink} target="_blank" rel="noreferrer">GitHub</a>
                </>
              )}
            </div>
          )}

          {p.projectType === "ux" && (
            <div style={{ fontSize: "0.9rem" }}>
              {p.role && <p><strong>Role:</strong> {p.role}</p>}
              {p.challenge && <p><strong>Challenge:</strong> {p.challenge}</p>}
              {p.metric && <p><strong>Success Metric:</strong> {p.metric}</p>}
              {p.prototypes && <a href={p.prototypes} target="_blank" rel="noreferrer">Interactive Prototype</a>}
            </div>
          )}

          {p.projectType === "code" && (
            <div style={{ fontSize: "0.9rem" }}>
              {p.primaryLanguage && <p><strong>Language:</strong> {p.primaryLanguage}</p>}
              {p.problem && <p><strong>Problem:</strong> {p.problem}</p>}
              {p.impact && <p><strong>Impact:</strong> {p.impact}</p>}
              {Array.isArray(p.snippets) && p.snippets.length > 0 && (
                <p><strong>Snippets:</strong> {p.snippets.map((s) => s.label).join(", ")}</p>
              )}
              {p.demoLink && <a href={p.demoLink} target="_blank" rel="noreferrer">Live Demo</a>}
              {p.repoUrl && (
                <>
                  {" | "}
                  <a href={p.repoUrl} target="_blank" rel="noreferrer">Repository</a>
                </>
              )}
            </div>
          )}

          {p.projectType === "design-system" && (
            <div style={{ fontSize: "0.9rem" }}>
              {p.version && <p><strong>Version:</strong> v{p.version}</p>}
              {Array.isArray(p.collection) && p.collection.length > 0 && (
                <p><strong>Collection:</strong> {p.collection.map((f) => `${f.name} (${f.files.length})`).join(", ")}</p>
              )}
              {Array.isArray(p.foundations) && p.foundations.length > 0 && (
                <p><strong>Foundations:</strong> {p.foundations.join(", ")}</p>
              )}
              {p.docsUrl && <a href={p.docsUrl} target="_blank" rel="noreferrer">Docs</a>}
              {p.repoUrl && (
                <>
                  {" | "}
                  <a href={p.repoUrl} target="_blank" rel="noreferrer">Repository</a>
                </>
              )}
            </div>
          )}

          <button
            onClick={() => exportSingle(p)}
            style={{ marginTop: "0.5rem", padding: "8px 12px", cursor: "pointer", background: "#222", color: "white", border: "none", borderRadius: "4px" }}
          >
            Export {p.slug}.json
          </button>
        </div>
      ))}

      {projects.length > 0 && (
        <button
          onClick={exportIndex}
          style={{ marginTop: "1rem", padding: "10px 15px", cursor: "pointer", background: "#444", color: "white", border: "none", borderRadius: "4px" }}
        >
          Export projects.index.json
        </button>
      )}
    </div>
  );
}
