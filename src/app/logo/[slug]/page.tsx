import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { assetPath, bySlug, getLogoBySlug, logos } from "@/lib/logos";
import { getAssetFacts } from "@/lib/assetFacts";
import { pageBySlug, related } from "@/lib/directory";
import { BrandLinks } from "@/components/features/BrandDirectory";
import { CopyButton } from "@/components/features/CopyButton";
import { LogoDetailClient } from "./LogoDetailClient";
import { SITE_URL } from "@/lib/constants";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => logos.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const logo = bySlug.get(slug) ?? notFound();
  const format = logo.fileType.toUpperCase();
  const title = `${logo.name} logo (${format}) – Download & embed | Allogo`;
  const description = `Preview the ${logo.name} logo on light and dark backgrounds, inspect its ${format} file and copy ${format === "SVG" ? "React, Vue, Svelte, Angular or " : ""}Markdown code.`;
  const url = `${SITE_URL}/logo/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ url: assetPath(logo), alt: logo.name }],
    },
    twitter: { card: "summary", title, description, images: [assetPath(logo)] },
  };
}

export default async function LogoPage({ params }: PageProps) {
  const { slug } = await params;
  const logo = await getLogoBySlug(slug);
  const page = pageBySlug.get(slug);
  if (!logo || !page) notFound();

  const facts = await getAssetFacts(logo);
  const group = related(logo, page);
  const file = `${SITE_URL}${assetPath(logo)}`;
  const directory = `/brands/${page.key}`;
  const label = `${page.letter} logos${page.number > 1 ? " · " + page.number : ""}`;
  const markdown = `![${logo.name.replace(/[[\]\\]/g, "\\$&")} logo](${file})`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ["Allogo", "/"],
          [label, directory],
          [logo.name, `/logo/${slug}`],
        ].map(([name, path], index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: SITE_URL + path,
        })),
      },
      {
        "@type": "ImageObject",
        name: `${logo.name} logo`,
        contentUrl: file,
        encodingFormat: facts.mime,
        contentSize: `${facts.bytes} bytes`,
        ...(logo.fileType !== "svg" && { width: facts.width, height: facts.height }),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto max-w-6xl px-4 pt-5 pb-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap gap-2 text-sm text-neutral-500 dark:text-neutral-400"
        >
          <Link href="/" className="hover:underline">
            ← Back to all logos
          </Link>
          <span>/</span>
          <Link href={directory} className="hover:underline">
            {label}
          </Link>
          <span>/</span>
          <span aria-current="page" className="text-foreground">
            {logo.name}
          </span>
        </nav>
        <LogoDetailClient logo={logo} facts={facts} />
        <section className="mt-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Markdown for your README</h2>
            <CopyButton content={markdown} />
          </div>
          <pre className="rounded-xl bg-neutral-100 dark:bg-neutral-900 p-4 text-sm whitespace-pre-wrap break-all">
            <code>{markdown}</code>
          </pre>
        </section>
        <section className="mt-9">
          <h2 className="text-lg font-semibold mb-2">{group.title}</h2>
          <BrandLinks items={group.items} />
        </section>
      </div>
    </>
  );
}
