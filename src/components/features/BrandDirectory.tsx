import Link from "next/link";
import Image from "next/image";
import { pages } from "@/lib/directory";
import { assetPath } from "@/lib/logos";
import type { Logo } from "@/lib/types";

export function Alphabet({ active }: { active?: string }) {
  return (
    <nav
      aria-label="Browse logos by initial"
      className="flex flex-wrap justify-center gap-1 font-mono text-sm"
    >
      {pages
        .filter((page) => page.number === 1)
        .map(({ key, letter }) => (
          <Link
            key={key}
            href={`/brands/${key}`}
            prefetch={false}
            aria-current={letter === active ? "location" : undefined}
            className="grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 aria-[current=location]:bg-neutral-900 aria-[current=location]:text-white dark:aria-[current=location]:bg-white dark:aria-[current=location]:text-neutral-900"
          >
            {letter}
          </Link>
        ))}
    </nav>
  );
}

export function BrandLinks({ items, compact = false }: { items: Logo[]; compact?: boolean }) {
  return (
    <ul
      className={
        compact
          ? "flex flex-wrap justify-center gap-x-4 gap-y-2"
          : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6"
      }
    >
      {items.map((logo) => (
        <li key={logo.slug} className="min-w-0">
          <Link
            prefetch={false}
            href={`/logo/${logo.slug}`}
            className={`group flex items-center text-sm hover:underline underline-offset-4 ${
              compact
                ? "gap-1.5 text-neutral-600 dark:text-neutral-300"
                : "gap-3 border-b border-neutral-200 dark:border-neutral-800 py-3 font-medium"
            }`}
          >
            <span
              className={`grid shrink-0 place-items-center rounded-md transition-transform group-hover:scale-110 ${logo.slug.endsWith("-white") ? "bg-neutral-800" : "bg-neutral-100"} ${compact ? "size-6 p-1" : "size-11 p-2"}`}
            >
              <Image
                src={assetPath(logo)}
                alt=""
                width={36}
                height={36}
                className="size-full min-h-0 object-contain"
                unoptimized
              />
            </span>
            <span className="break-words min-w-0">{logo.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
