import type { MetadataRoute } from "next";
import { logos } from "@/lib/logos";
import { pages } from "@/lib/directory";
import { SITE_URL } from "@/lib/constants";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/faq",
    "/contact",
    "/legal",
    "/privacy",
    "/terms",
    ...pages.map(({ key }) => `/brands/${key}`),
    ...logos.map(({ slug }) => `/logo/${slug}`),
  ].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
