import { readFile } from "node:fs/promises";
import { cache } from "react";
import data from "@/data/logos.json";
import type { Logo, LogoWithSvg } from "./types";

// One source for search, static routes and the sitemap. The export fails on
// missing or undecodable assets instead of publishing a partial directory.
export const logos = data as Logo[];
export const bySlug = new Map(logos.map((logo) => [logo.slug, logo]));
if (bySlug.size !== logos.length || !logos.length) throw Error("Invalid logo catalog");

export function assetPath(logo: Logo) {
  return `/logos/${logo.slug}/icon.${logo.fileType}`;
}

export const getLogoBySlug = cache(async (slug: string): Promise<LogoWithSvg | null> => {
  const logo = bySlug.get(slug);
  if (!logo) return null;
  if (logo.fileType !== "svg") return logo;
  const svgContent = await readFile(`public${assetPath(logo)}`, "utf8");
  return { ...logo, svgContent };
});
