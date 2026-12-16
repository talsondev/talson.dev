import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeProject, projectHref } from "./project-data.mjs";
import { GENERATED_MARKER, renderProjectPage } from "./project-page-template.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dataRoot = join(root, "data");
const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));

// Case-insensitive development filesystems can mask broken URLs on static hosts.
const entriesByDirectory = new Map();
async function localMediaPath(src, slug) {
    if (!src || !src.startsWith("/") || src.startsWith("//")) return src;
    const url = new URL(src, "https://talson.dev");
    const segments = url.pathname.split("/").slice(1).map(decodeURIComponent);
    let directory = root;
    const actual = [];
    for (const segment of segments) {
        if (!segment || segment === "." || segment === ".." || /[/\\]/.test(segment)) break;
        if (!entriesByDirectory.has(directory)) {
            entriesByDirectory.set(directory, await readdir(directory).catch((err) => {
                if (err.code === "ENOENT" || err.code === "ENOTDIR") return [];
                throw err;
            }));
        }
        const entries = entriesByDirectory.get(directory);
        const match = entries.includes(segment) ? segment : entries.find((entry) => entry.toLowerCase() === segment.toLowerCase());
        if (!match) break;
        actual.push(match);
        directory = join(directory, match);
    }
    if (actual.length !== segments.length || !(await stat(directory)).isFile()) {
        console.warn(`Project ${slug}: missing media ${src}; omitting it from the page.`);
        return "";
    }
    const path = `/${actual.map(encodeURIComponent).join("/")}`;
    if (actual.some((segment, i) => segment !== segments[i])) {
        console.warn(`Project ${slug}: using on-disk media casing ${path} for ${src}.`);
    }
    return `${path}${url.search}${url.hash}`;
}

const index = await readJson(join(dataRoot, "projects.index.json"));
const manifest = Array.isArray(index) ? index : index?.projects;
if (!Array.isArray(manifest)) throw new Error("projects.index.json must list project JSON files.");

const pages = new Map();
for (const file of manifest) {
    if (typeof file !== "string" || !file.endsWith(".json")) throw new Error(`Invalid project filename: ${file}`);
    const source = resolve(dataRoot, file);
    if (!source.startsWith(`${dataRoot}${sep}`)) throw new Error(`Project JSON must be inside data/: ${file}`);
    const json = await readJson(source);
    for (const raw of Array.isArray(json) ? json : [json]) {
        const project = normalizeProject(raw);
        if (!project || typeof project.title !== "string" || !project.title.trim()) {
            throw new Error(`Project in ${file} is missing a title.`);
        }
        const { slug } = project;
        if (pages.has(slug)) throw new Error(`Duplicate project slug: ${slug} (${file})`);
        for (const key of ["logoImage", "heroBackgroundImage", "heroBackgroundVideo"]) {
            project[key] = await localMediaPath(project[key], slug);
        }
        if (project.gallery) {
            project.gallery = (await Promise.all(project.gallery.map((src) => localMediaPath(src, slug)))).filter(Boolean);
        }
        if (project.projectType === "ux" && Array.isArray(project.caseStudy?.stages)) {
            for (const stage of project.caseStudy.stages) {
                if (!Array.isArray(stage?.images)) continue;
                for (const image of stage.images) {
                    if (typeof image?.src === "string") image.src = await localMediaPath(image.src, slug);
                }
            }
        }
        pages.set(slug, renderProjectPage(project));
    }
}

// Check all destinations before writing, so this never overwrites a hand-written page.
for (const slug of pages.keys()) {
    const path = join(root, projectHref(slug), "index.html");
    const existing = await readFile(path, "utf8").catch((err) => {
        if (err.code === "ENOENT") return null;
        throw err;
    });
    if (existing !== null && !existing.includes(GENERATED_MARKER)) throw new Error(`Not a generated project page: ${path}`);
}

for (const [slug, html] of pages) {
    const path = join(root, projectHref(slug), "index.html");
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, html);
}
console.log(`Generated ${pages.size} static project pages.`);
