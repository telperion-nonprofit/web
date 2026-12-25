#!/usr/bin/env node
/**
 * Checks every page in dist/ the way a browser and a search engine read it:
 *
 * - The stylesheet is in <head>. The HTML parser ends <head> at the first
 *   element that does not belong there (a custom element such as
 *   <vercel-analytics>, a stray <div>) and moves the rest into <body>. A
 *   stylesheet there no longer blocks the first paint, so the page flashes
 *   unstyled. parse5 follows the same parsing rules as a browser.
 * - A page has one address: its canonical link, the sitemap and the language
 *   links agree, and the language links lead there and back.
 * - Each title and description is there and belongs to one page.
 * - Every link within the site leads somewhere, also from llms.txt and the
 *   Markdown copies of the articles.
 */
import { existsSync, statSync } from "node:fs";
import { glob, readFile } from "node:fs/promises";
import { parse } from "parse5";

const SITE = "https://www.telperion.cz";
const problems = [];

/** Every element below the node, in the order of the document. */
function* walk(node) {
  for (const child of node.childNodes ?? []) {
    if (child.tagName) yield child;
    yield* walk(child);
  }
}
const attr = (node, name) => node?.attrs.find((a) => a.name === name)?.value;
const isStylesheet = (node) =>
  node.tagName === "link" && attr(node, "rel") === "stylesheet";

/** dist/en/index.html → /en */
const addressOf = (file) =>
  `/${file.replace(/^dist\//, "").replace(/\/?(index)?\.html$/, "")}`;

/** Path within the site, or undefined for a link that leads elsewhere. */
function internal(link, from) {
  const url = URL.canParse(link, SITE + from) && new URL(link, SITE + from);
  return url && url.origin === SITE ? url.pathname : undefined;
}

function checkLink(link, from) {
  const path = internal(link, from);
  // Vercel adds the scripts under /_vercel/ to the deployment.
  if (!path || path.startsWith("/_vercel/")) return;
  const file = `dist${decodeURI(path)}`;
  const found =
    existsSync(`${file}/index.html`) ||
    (existsSync(file) && statSync(file).isFile());
  if (!found) problems.push(`${from}: nothing at ${link}`);
}

const pages = new Map();
for await (const file of glob("dist/**/*.html")) {
  const path = addressOf(file);
  const html = parse(await readFile(file, "utf8")).childNodes.find(
    (node) => node.tagName === "html",
  );
  const [head, body] = ["head", "body"].map((name) => [
    ...walk(html.childNodes.find((node) => node.tagName === name)),
  ]);
  const find = (tag, name, value) =>
    head.find((node) => node.tagName === tag && attr(node, name) === value);

  if (!head.some(isStylesheet) || body.some(isStylesheet)) {
    problems.push(`${path}: the stylesheet is not in <head>`);
  }
  for (const node of [...head, ...body]) {
    if (!["a", "link", "img", "script"].includes(node.tagName)) continue;
    const link = attr(node, "href") ?? attr(node, "src");
    if (link) checkLink(link, path);
  }

  pages.set(path, {
    lang: attr(html, "lang")?.slice(0, 2),
    title: head.find((node) => node.tagName === "title")?.childNodes[0]?.value,
    description: attr(find("meta", "name", "description"), "content"),
    noindex: Boolean(find("meta", "name", "robots")),
    canonical: attr(find("link", "rel", "canonical"), "href"),
    versions: Object.fromEntries(
      head
        .filter((node) => attr(node, "hreflang"))
        .map((node) => [attr(node, "hreflang"), attr(node, "href")]),
    ),
  });
}

const sitemap = new Set();
for await (const file of glob("dist/sitemap-[0-9]*.xml")) {
  for (const [, url] of (await readFile(file, "utf8")).matchAll(
    /<loc>(.+?)<\/loc>/g,
  )) {
    sitemap.add(internal(url, "/"));
  }
}

const seen = new Map();
for (const [path, page] of pages) {
  for (const text of [page.title, page.description]) {
    if (!text) problems.push(`${path}: no title or no description`);
    const key = `${page.lang} ${text}`;
    if (seen.has(key)) {
      problems.push(`${path}: same text as ${seen.get(key)}: "${text}"`);
    }
    seen.set(key, path);
  }

  if (sitemap.has(path) === page.noindex) {
    problems.push(`${path}: the sitemap and "noindex" do not agree`);
  }
  if (page.noindex) continue;

  if (page.canonical !== new URL(path, SITE).href) {
    problems.push(`${path}: the canonical link is ${page.canonical}`);
  }
  if (page.versions[page.lang] !== page.canonical) {
    problems.push(`${path}: the language links leave out this page`);
  }
  for (const [lang, url] of Object.entries(page.versions)) {
    const version = pages.get(internal(url, path));
    if (version && version.versions[page.lang] !== page.canonical) {
      problems.push(`${path}: the "${lang}" page does not link back`);
    }
  }
}
for (const path of sitemap) {
  if (!pages.has(path)) problems.push(`sitemap: nothing at ${path}`);
}

for await (const file of glob("dist/**/*.{md,txt}")) {
  const text = await readFile(file, "utf8");
  for (const [, link] of text.matchAll(/\]\((.+?)\)/g)) {
    checkLink(link, file.replace(/^dist/, ""));
  }
}

if (pages.size === 0) problems.push("dist/ is empty, run `npm run build`");
if (problems.length > 0) {
  console.error(problems.map((problem) => `✗ ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${pages.size} pages, ${sitemap.size} of them in the sitemap`);
