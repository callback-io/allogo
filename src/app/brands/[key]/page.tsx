import Link from "next/link";
import { notFound } from "next/navigation";
import { pages } from "@/lib/directory";
import { Alphabet, BrandLinks } from "@/components/features/BrandDirectory";

type Props = { params: Promise<{ key: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => pages.map(({ key }) => ({ key }));

async function getPage({ params }: Props) {
  const { key } = await params;
  return pages.find((page) => page.key === key) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { key, number, letter, entries } = await getPage(props);
  const title = `${letter} logos · ${entries[0].name} to ${entries.at(-1)!.name} · Page ${number} | Allogo`;
  const description = `Browse ${entries.length} brand logos from ${entries[0].name} to ${entries.at(-1)!.name}. Preview the artwork, check image dimensions and copy embed code.`;
  const url = `/brands/${key}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

export default async function DirectoryPage(props: Props) {
  const { letter, keys, number, entries, total } = await getPage(props);
  const link = "px-2.5 py-1.5 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800";
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12">
      <Link href="/" className="text-sm hover:underline">
        ← All logos
      </Link>
      <div className="my-6 flex items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Logos <span className="font-pixel">{letter}</span>
        </h1>
        <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
          {total} logos · {number} / {keys.length}
        </p>
      </div>
      <Alphabet active={letter} />
      <div className="mt-6">
        <BrandLinks items={entries} />
      </div>
      {keys.length > 1 && (
        <nav
          aria-label="Directory pages"
          className="mt-8 flex justify-center flex-wrap items-center gap-1 text-sm"
        >
          {number > 1 && (
            <Link className={link} rel="prev" href={`/brands/${keys[number - 2]}`}>
              ← Previous
            </Link>
          )}
          {keys.map((key, i) =>
            i + 1 === number ? (
              <span
                key={key}
                aria-current="page"
                className="rounded-md bg-foreground text-background px-2.5 py-1.5"
              >
                {number}
              </span>
            ) : (
              <Link key={key} className={link} prefetch={false} href={`/brands/${key}`}>
                {i + 1}
              </Link>
            ),
          )}
          {number < keys.length && (
            <Link className={link} rel="next" href={`/brands/${keys[number]}`}>
              Next →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
