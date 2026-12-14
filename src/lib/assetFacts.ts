import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { assetPath } from "./logos";
import type { LogoWithSvg } from "./types";

const linear = (value: number) => {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

// Compare the visible ink with white and #171717. Ignore antialiased edges
// when counting colors, and label the result as a sample, not a brand guide.
function sample(pixels: Buffer) {
  const counts = new Map<string, number>();
  let transparent = false,
    light = 0,
    dark = 0;
  let peak = 0;
  for (let i = 3; i < pixels.length; i += 4) peak = Math.max(peak, pixels[i]);
  const threshold = Math.min(225, peak);
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 255) transparent = true;
    if (!peak || pixels[i + 3] < threshold) continue;
    const hex = "#" + pixels.toString("hex", i, i + 3).toUpperCase();
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
    const y =
      0.2126 * linear(pixels[i]) + 0.7152 * linear(pixels[i + 1]) + 0.0722 * linear(pixels[i + 2]);
    light += 1.05 / (y + 0.05);
    dark += (y + 0.05) / (linear(23) + 0.05);
  }
  const colors = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([hex]) => hex);
  const background = !transparent
    ? "opaque"
    : light > dark * 1.4
      ? "light"
      : dark > light * 1.4
        ? "dark"
        : "mixed";
  return { colors, transparent, background } as const;
}

export async function getAssetFacts(logo: LogoWithSvg) {
  const data = logo.svgContent
    ? Buffer.from(logo.svgContent)
    : await readFile(`public${assetPath(logo)}`);
  const root = logo.svgContent?.match(/<svg\b[^>]*>/i)?.[0];
  const box = root
    ?.match(/\bviewBox\s*=\s*["']([^"']+)["']/)?.[1]
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (box && (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0)) {
    throw Error(`Invalid viewBox in ${logo.slug}`);
  }
  // Bound the preview canvas even when SVG coordinates are microscopic or
  // extremely large. Never rewrite the downloaded SVG or its viewBox.
  let source = data;
  if (root && box && !/\s(?:width|height)\s*=/.test(root)) {
    const scale = 128 / Math.max(box[2], box[3]);
    source = Buffer.from(
      logo.svgContent!.replace(
        root,
        root.replace("<svg", `<svg width="${box[2] * scale}" height="${box[3] * scale}"`),
      ),
    );
  }
  const image = sharp(source);
  const meta = await image.metadata();
  const ext =
    meta.format === "heif" && meta.compression === "av1"
      ? "avif"
      : meta.format === "jpeg"
        ? "jpg"
        : meta.format;
  if (logo.fileType !== ext) throw Error(`Wrong image format for ${logo.slug}: ${ext}`);
  const pixels = await image
    .resize(96, 96, { fit: "inside" })
    .toColourspace("srgb")
    .ensureAlpha()
    .raw()
    .toBuffer();
  const width = box?.[2] ?? meta.width;
  const height = box?.[3] ?? meta.height;
  const preview = sample(pixels);
  if (!preview.colors.length) throw Error(`Empty image: ${logo.slug}`);
  return {
    bytes: data.length,
    mime: `image/${ext === "svg" ? "svg+xml" : meta.format === "jpeg" ? "jpeg" : ext}`,
    viewBox: box?.join(" "),
    width,
    height,
    ratio: width === height ? "1:1" : `${Number((width / height).toPrecision(4))}:1`,
    ...preview,
  };
}
