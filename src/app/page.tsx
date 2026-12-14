import { HomeContent } from "@/components/features/HomeContent";
import { Alphabet, BrandLinks } from "@/components/features/BrandDirectory";
import { lookup } from "@/lib/directory";
import { logos } from "@/lib/logos";

const featured = lookup(["github", "react", "figma", "cloudflare", "docker", "stripe"]);
const searchable = logos.map(({ name, slug, fileType, tags, category }) => ({
  name, slug, fileType, ...(tags && { tags }), ...(category && { category }),
}));

export default function HomePage() {
  return (
    <HomeContent logos={searchable}>
      <nav aria-label="Featured logos" className="my-5">
        <BrandLinks items={featured} compact />
      </nav>
      <Alphabet />
    </HomeContent>
  );
}
