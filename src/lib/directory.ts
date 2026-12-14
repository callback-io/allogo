import { logos, bySlug } from "./logos";
import type { Logo } from "./types";

const pageSize = 60;
const compare = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const groups = new Map<string, Logo[]>();
for (const logo of [...logos].sort((a, b) => compare.compare(a.name, b.name))) {
  const first = logo.name[0].toUpperCase();
  const letter = /[A-Z]/.test(first) ? first : /[0-9]/.test(first) ? "0–9" : "Other";
  if (!groups.has(letter)) groups.set(letter, []);
  groups.get(letter)!.push(logo);
}

export const pages = Array.from(groups).flatMap(([letter, entries]) => {
  const count = Math.ceil(entries.length / pageSize);
  const root = letter === "0–9" ? "0-9" : letter.toLowerCase();
  const keys = Array.from({ length: count }, (_, i) => (i ? `${root}-${i + 1}` : root));
  return keys.map((key, i) => ({
    key,
    keys,
    letter,
    number: i + 1,
    total: entries.length,
    entries: entries.slice(i * pageSize, (i + 1) * pageSize),
  }));
});
export type BrandPage = (typeof pages)[number];
export const pageBySlug = new Map(
  pages.flatMap((page) => page.entries.map((logo) => [logo.slug, page] as const)),
);

export function lookup(slugs: string[]) {
  return slugs.map((slug) => {
    const item = bySlug.get(slug);
    if (!item) throw Error(`Unknown featured logo: ${slug}`);
    return item;
  });
}

// Curated links only. Do not infer a brand relationship from shared hosting.
const collections = [
  ["Source code hosting", "github gitlab bitbucket"],
  ["Web UI libraries and frameworks", "react vue angular svelte"],
  ["Programming languages", "typescript javascript python kotlin rust go"],
  ["Design tools", "figma sketch canva inkscape adobe-illustrator"],
  ["Adobe applications", "adobe-incopy adobe-indesign adobe-photoshop adobe-acrobat"],
  ["Cloud platforms", "aws google-cloud cloudflare vercel netlify digital-ocean"],
  ["Payments", "paypal stripe visa mastercard square"],
  ["Financial services", "acorns revolut coinbase"],
  ["Retail brands", "adidas target walmart"],
  ["Team communication", "slack chatwork zoom discord"],
  ["XPeng", "xpeng xpeng-white"],
  ["Toyota", "toyota toyota-czech"],
].map(([title, list]) => ({ title, items: lookup(list.split(" ")) }));

export function related(logo: Logo, page: BrandPage) {
  const group = collections.find(({ items }) => items.some((item) => item.slug === logo.slug));
  if (group) return { title: group.title, items: group.items.filter((x) => x.slug !== logo.slug) };

  const entries = groups.get(page.letter)!;
  const i = entries.findIndex((x) => x.slug === logo.slug);
  const start = Math.max(0, Math.min(i - 2, entries.length - 5));
  return {
    title: `More in the ${page.letter} directory`,
    items: entries.slice(start, start + 5).filter((x) => x.slug !== logo.slug),
  };
}
