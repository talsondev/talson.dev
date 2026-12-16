import { useRef, useState } from "react";
import { serializeProject, slugify, WEBSITE_LAYOUTS } from "./projectSerializer.js";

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

function Field({ label, value, onChange, type = "text", required, ...props }) {
  const Control = type === "textarea" ? "textarea" : "input";
  return (
    <div>
      <label>
        {label}<br />
        <Control
          {...(type === "textarea" ? { rows: 3 } : { type })}
          {...props}
          required={required}
          pattern={type === "text" && required ? ".*\\S.*" : undefined}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

function RepeatableFields({ label, itemLabel, items = [], onChange, renderItem }) {
  const nextId = useRef(0);
  return (
    <fieldset>
      <legend>{label}</legend>
      {items.map((item, index) => (
        <fieldset key={item.id}>
          <legend>{itemLabel} {index + 1}</legend>
          {renderItem(item, (name, value) => onChange(items.map((row) => row.id === item.id ? { ...row, [name]: value } : row)))}
          <button type="button" onClick={() => onChange(items.filter((row) => row.id !== item.id))}>
            Remove {itemLabel.toLowerCase()} {index + 1}
          </button>
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange([...items, { id: nextId.current++ }])}>
        Add {itemLabel.toLowerCase()}
      </button>
    </fieldset>
  );
}

function TextList({ label, itemLabel, items, onChange }) {
  return (
    <RepeatableFields label={label} itemLabel={itemLabel} items={items} onChange={onChange}
      renderItem={(item, update) => (
        <Field label={itemLabel} value={item.text} onChange={(value) => update("text", value)} />
      )}
    />
  );
}

function FactList({ label, itemLabel, items, onChange }) {
  return (
    <RepeatableFields label={label} itemLabel={itemLabel} items={items} onChange={onChange}
      renderItem={(item, update) => (
        <>
          <Field label="Value (e.g. 66.7%)" value={item.value} onChange={(value) => update("value", value)} required />
          <Field label="Label" value={item.label} onChange={(value) => update("label", value)} required />
        </>
      )}
    />
  );
}

function StageList({ items, onChange }) {
  return (
    <RepeatableFields label="Design stages" itemLabel="Stage" items={items} onChange={onChange}
      renderItem={(stage, updateStage) => (
        <>
          <Field label="Stage title" value={stage.title} onChange={(value) => updateStage("title", value)} required />
          <Field label="Stage body" type="textarea" value={stage.body} onChange={(value) => updateStage("body", value)} />
          <RepeatableFields label="Stage images" itemLabel="Image" items={stage.images} onChange={(value) => updateStage("images", value)}
            renderItem={(image, updateImage) => (
              <>
                <Field label="Image path or URL" placeholder="/assets/plata-ux/welcome.png" value={image.src} onChange={(value) => updateImage("src", value)} required />
                <Field label="Image alt text" value={image.alt} onChange={(value) => updateImage("alt", value)} />
                <Field label="Caption" value={image.caption} onChange={(value) => updateImage("caption", value)} />
                <Field label="Image width (px)" type="number" min="1" step="1" value={image.width} onChange={(value) => updateImage("width", value)} />
                <Field label="Image height (px)" type="number" min="1" step="1" value={image.height} onChange={(value) => updateImage("height", value)} />
              </>
            )}
          />
        </>
      )}
    />
  );
}

function CaseStudyFields({ study = {}, onChange }) {
  const credit = study.credit || {};
  const updateCredit = (name, value) => onChange("credit", { ...credit, [name]: value });
  return (
    <fieldset>
      <legend>Detailed case study (optional)</legend>
      <Field label="Headline" value={study.headline} onChange={(value) => onChange("headline", value)} />
      <Field label="Overview" type="textarea" value={study.overview} onChange={(value) => onChange("overview", value)} />
      <Field label="Year" placeholder="2024" value={study.year} onChange={(value) => onChange("year", value)} />
      <Field label="Industry" value={study.industry} onChange={(value) => onChange("industry", value)} />
      <TextList label="Tools" itemLabel="Tool" items={study.tools} onChange={(value) => onChange("tools", value)} />
      <fieldset>
        <legend>Hero image details</legend>
        <p>Set the hero image path in the project fields above.</p>
        <Field label="Hero image alt text" value={study.heroAlt} onChange={(value) => onChange("heroAlt", value)} />
        <Field label="Hero image width (px)" type="number" min="1" step="1" value={study.heroWidth} onChange={(value) => onChange("heroWidth", value)} />
        <Field label="Hero image height (px)" type="number" min="1" step="1" value={study.heroHeight} onChange={(value) => onChange("heroHeight", value)} />
      </fieldset>
      <FactList label="Research findings" itemLabel="Finding" items={study.findings} onChange={(value) => onChange("findings", value)} />
      <FactList label="Feature priorities" itemLabel="Priority" items={study.priorities} onChange={(value) => onChange("priorities", value)} />
      <StageList items={study.stages} onChange={(value) => onChange("stages", value)} />
      <TextList label="Next steps" itemLabel="Next step" items={study.nextSteps} onChange={(value) => onChange("nextSteps", value)} />
      <Field label="Success metric heading" value={study.metricLabel} onChange={(value) => onChange("metricLabel", value)} />
      <fieldset>
        <legend>Credit</legend>
        <Field label="Credit link label" value={credit.label} onChange={(value) => updateCredit("label", value)} />
        <Field label="Credit URL" type="url" placeholder="https://example.com/case-study" value={credit.url} onChange={(value) => updateCredit("url", value)} />
        <Field label="Credit note" type="textarea" value={credit.note} onChange={(value) => updateCredit("note", value)} />
      </fieldset>
    </fieldset>
  );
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

  const inferredSlug = form.title ? form.slug || slugify(form.title) : "";
  const websiteLayout = form.websiteLayout || "showcase";

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const setCaseStudyField = (name, value) => {
    setForm((current) => ({ ...current, caseStudy: { ...current.caseStudy, [name]: value } }));
  };

  const handleTypeChange = (e) => {
    setProjectType(e.target.value);
    setForm({});
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const newProject = serializeProject(projectType, form, fieldConfig[projectType]);
    if (!newProject) return;

    setProjects((current) => [...current, newProject]);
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
    <div style={{ maxWidth: "700px", margin: "2rem auto", padding: "1rem" }}>
      <h2>Add Project</h2>

      <div style={{ display: "flex", gap: "15px", marginBottom: "1.5rem" }}>
        <label>
          <input type="radio" name="projectType" value="website" checked={projectType === "website"} onChange={handleTypeChange} />{" "}
          Website
        </label>
        <label>
          <input type="radio" name="projectType" value="ux" checked={projectType === "ux"} onChange={handleTypeChange} /> UX Case Study
        </label>
        <label>
          <input type="radio" name="projectType" value="code" checked={projectType === "code"} onChange={handleTypeChange} /> Code/Git Repo
        </label>
        <label>
          <input type="radio" name="projectType" value="design-system" checked={projectType === "design-system"} onChange={handleTypeChange} /> Design System
        </label>
      </div>

      <form onSubmit={handleAdd}>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {projectType === "website" && (
            <label>
              Website layout{" "}
              <select value={websiteLayout} onChange={(e) => setField("websiteLayout", e.target.value)}>
                {Object.entries(WEBSITE_LAYOUTS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          )}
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
                required={field.name === "title"}
                pattern={field.name === "title" ? ".*\\S.*" : undefined}
                style={{ padding: "8px" }}
              />
            );
          })}
          <Field label="Project card summary (optional)" type="textarea" value={form.summary} onChange={(value) => setField("summary", value)} />
          {projectType === "website" && (
            <Field label="Impact / outcome (optional)" type="textarea" value={form.impact} onChange={(value) => setField("impact", value)} />
          )}
          {projectType === "website" && websiteLayout === "landingpage" && (
            <Field label="Live site link label (optional)" placeholder="e.g. Try the demo" value={form.callToAction} onChange={(value) => setField("callToAction", value)} />
          )}
          {projectType === "website" && websiteLayout === "e-commerce" && (
            <>
              <TextList label="Commerce features (optional)" itemLabel="Commerce feature" items={form.commerceFeatures} onChange={(value) => setField("commerceFeatures", value)} />
              <FactList label="Measured commerce metrics (optional)" itemLabel="Metric" items={form.commerceMetrics} onChange={(value) => setField("commerceMetrics", value)} />
            </>
          )}
          {projectType === "ux" && <CaseStudyFields study={form.caseStudy} onChange={setCaseStudyField} />}
        </div>

        <p style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: "#555" }}>
          Output file: <strong>{inferredSlug || "project"}.json</strong>
        </p>

        <button
          type="submit"
          style={{ marginTop: "1rem", padding: "10px 15px", cursor: "pointer", background: "#0070f3", color: "white", border: "none", borderRadius: "4px" }}
        >
          Add Project
        </button>
      </form>

      <h3 style={{ marginTop: "2rem" }}>Preview List</h3>
      {projects.map((p, i) => (
        <div key={i} style={{ border: "1px solid #ddd", padding: "15px", margin: "10px 0", borderRadius: "5px", position: "relative" }}>
          <span style={{ position: "absolute", top: "10px", right: "10px", fontSize: "0.75rem", color: "#888", textTransform: "uppercase" }}>
            {p.projectType}
          </span>

          <h4 style={{ margin: "0 0 8px 0" }}>{p.title}</h4>
          <p style={{ margin: "0 0 8px 0", color: "#666" }}>slug: {p.slug}</p>
          {p.summary && <p><strong>Summary:</strong> {p.summary}</p>}

          {p.projectType === "website" && (
            <div style={{ fontSize: "0.9rem" }}>
              <p><strong>Layout:</strong> {WEBSITE_LAYOUTS[p.websiteLayout]}</p>
              {p.impact && <p><strong>Impact:</strong> {p.impact}</p>}
              {p.commerceFeatures && <p><strong>Commerce features:</strong> {p.commerceFeatures.join(", ")}</p>}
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
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer">{p.callToAction || "Live URL"}</a>}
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
              {p.caseStudy?.headline && <p><strong>Headline:</strong> {p.caseStudy.headline}</p>}
              {p.role && <p><strong>Role:</strong> {p.role}</p>}
              {p.challenge && <p><strong>Challenge:</strong> {p.challenge}</p>}
              {p.metric && <p><strong>{p.caseStudy?.metricLabel || "Success Metric"}:</strong> {p.metric}</p>}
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
