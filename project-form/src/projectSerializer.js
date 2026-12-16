export const WEBSITE_LAYOUTS = {
  showcase: "Showcase",
  "e-commerce": "E-commerce",
  landingpage: "Landing page",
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
  return raw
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
  return raw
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

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "project";
}

function textFields(source, ...keys) {
  return Object.fromEntries(keys.map((key) => [key, source[key]?.trim()]).filter(([, value]) => value));
}

function dimensions(source, ...keys) {
  return Object.fromEntries(keys.map((key) => [key, Number(source[key])])
    .filter(([, value]) => Number.isSafeInteger(value) && value > 0));
}

function strings(rows = []) {
  return rows.map(({ text }) => text?.trim()).filter(Boolean);
}

function facts(rows = []) {
  return rows.map((row) => textFields(row, "value", "label")).filter(({ value, label }) => value && label);
}

export function serializeCaseStudy(study = {}) {
  const result = {
    ...textFields(study, "headline", "overview", "year", "industry", "heroAlt", "metricLabel"),
    ...dimensions(study, "heroWidth", "heroHeight"),
  };
  const lists = {
    tools: strings(study.tools),
    findings: facts(study.findings),
    priorities: facts(study.priorities),
    stages: (study.stages || []).map((stage) => {
      const images = (stage.images || []).map((image) => ({
        ...textFields(image, "src", "alt", "caption"),
        ...dimensions(image, "width", "height"),
      })).filter(({ src }) => src);
      return {
        ...textFields(stage, "title", "body"),
        ...(images.length ? { images } : {}),
      };
    }).filter(({ title }) => title),
    nextSteps: strings(study.nextSteps),
  };
  for (const [key, items] of Object.entries(lists)) {
    if (items.length) result[key] = items;
  }
  const credit = textFields(study.credit || {}, "label", "url", "note");
  if (Object.keys(credit).length) result.credit = credit;
  return result;
}

export function serializeProject(projectType, form, fields) {
  if (!form.title?.trim()) return null;

  const project = { projectType, slug: slugify(form.slug || form.title) };
  for (const { name } of fields) {
    if (form[name]) project[name] = form[name];
  }
  for (const name of commaSeparatedFields) {
    if (project[name]) project[name] = project[name].split(",").map((s) => s.trim()).filter(Boolean);
  }
  if (project.snippets) project.snippets = parseSnippets(project.snippets);
  if (project.collection) project.collection = parseCollection(project.collection);

  Object.assign(project, textFields(form, "summary"));
  if (projectType === "ux") {
    const caseStudy = serializeCaseStudy(form.caseStudy);
    if (Object.keys(caseStudy).length) project.caseStudy = caseStudy;
  }
  if (projectType === "website") {
    project.websiteLayout = Object.hasOwn(WEBSITE_LAYOUTS, form.websiteLayout) ? form.websiteLayout : "showcase";
    Object.assign(project, textFields(form, "impact"));
    if (project.websiteLayout === "landingpage") Object.assign(project, textFields(form, "callToAction"));
    if (project.websiteLayout === "e-commerce") {
      const features = strings(form.commerceFeatures);
      const metrics = facts(form.commerceMetrics);
      if (features.length) project.commerceFeatures = features;
      if (metrics.length) project.commerceMetrics = metrics;
    }
  }
  return project;
}
