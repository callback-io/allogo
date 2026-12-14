import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const read = (file) => readFileSync(file, "utf8");
const catalog = JSON.parse(read("src/data/logos.json"));
const xml = read("out/sitemap.xml");
const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
const routes = new Set(locations.map((u) => u.pathname));
assert.equal(routes.size, locations.length, "Duplicate sitemap URLs");
assert.equal(locations[0].pathname, "/");
const origin = locations[0].origin;
const directory = new Map();
const details = new Set(catalog.map((logo) => "/logo/" + logo.slug));
const hashes = new Map();
const links = new Map();
for (const { pathname, origin: host } of locations) {
  assert.equal(host, origin);
  const html = read("out" + (pathname === "/" ? "/index" : pathname) + ".html");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, origin + pathname, pathname);
  assert.doesNotMatch(
    html,
    /name="robots" content="[^"]*noindex|script:ld\+json|search_term_string/,
  );
  const anchors = [...html.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)"/g)].map((m) => m[1]);
  links.set(pathname, anchors);
  for (const href of anchors) {
    if (/^\/(brands|logo)\//.test(href)) assert(routes.has(href), `${pathname} links to ${href}`);
    if (pathname.startsWith("/brands/") && href.startsWith("/logo/")) {
      assert(details.has(href) && !directory.has(href), href);
      directory.set(href, pathname);
    }
  }
  if (!pathname.startsWith("/logo/")) continue;
  assert(details.has(pathname));
  const graph = [
    ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
  ].flatMap((m) => JSON.parse(m[1])["@graph"] || []);
  const image = graph.find((item) => item["@type"] === "ImageObject");
  const crumbs = graph.find((item) => item["@type"] === "BreadcrumbList");
  assert.equal(crumbs.itemListElement.at(-1).item, origin + pathname);
  assert(
    anchors.some((href) => href.startsWith("/logo/") && href !== pathname),
    pathname,
  );
  const file = new URL(image.contentUrl);
  assert.equal(file.origin, origin);
  assert(file.pathname.startsWith("/logos/" + pathname.slice(6) + "/icon."));
  const bytes = readFileSync("out" + file.pathname);
  assert.equal(image.contentSize, bytes.length + " bytes");
  assert(
    html.includes(`href="${file.pathname}"`) && html.includes("Markdown for your README"),
    pathname,
  );
  const digest = createHash("sha256").update(bytes).digest("hex");
  assert(!hashes.has(digest), `Identical files for ${hashes.get(digest)} and ${pathname}`);
  hashes.set(digest, pathname);
}
// Traverse only plain homepage and directory anchors, without JavaScript,
// sitemap links, search results, or recommendations on detail pages.
const reached = new Set(["/"]);
for (const route of reached) {
  if (route !== "/" && !route.startsWith("/brands/")) continue;
  for (const href of links.get(route)) if (routes.has(href)) reached.add(href);
}
assert(links.get("/").some((href) => details.has(href)));
for (const path of details) {
  assert(reached.has(path) && directory.has(path), path);
  assert(links.get(path).includes(directory.get(path)), `Missing return link from ${path}`);
}
for (const path of routes) if (path.startsWith("/brands/")) assert(reached.has(path), path);
for (const { slug } of JSON.parse(read("src/data/held-logos.json"))) {
  assert(!existsSync(`out/logo/${slug}.html`) && !routes.has("/logo/" + slug), slug);
}
assert(!existsSync("out/logo/man.html") && !existsSync("out/logo/xpeng-black.html"));
assert(read("out/_redirects").includes("/logo/xpeng-black /logo/xpeng 301"));
console.log(`Checked ${routes.size} URLs and ${details.size} unique, reachable logo pages.`);

// Keep active pages static and prevent a restored listing from being masked.
const retired = JSON.parse(read("out/_routes.json")).include;
const held = JSON.parse(read("src/data/held-logos.json"));
assert.deepEqual(retired.sort(), ["/logo/man", ...held.map(({ slug }) => "/logo/" + slug)].sort());
assert(retired.every(path => !routes.has(path)) && existsSync("out/404.html"));
