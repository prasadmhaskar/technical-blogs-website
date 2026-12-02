import { Listing } from "@/components/blog/Listing";
import { normalizeFilters } from "@/lib/filters";
import { metadata } from "@/lib/seo";
import { site } from "@/config/site";

export async function generateMetadata({ searchParams }) {
  return metadata({
    title: "Articles",
    path: "/blogs",
    description: "Browse " + site.name + " by topic, tag, or keyword.",
    index: Object.keys(await searchParams).length === 0,
  });
}
export default async function Articles({ searchParams }) {
  return <Listing filters={normalizeFilters(await searchParams)} />;
}
