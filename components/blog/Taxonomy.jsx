import { notFound } from "next/navigation";
import { getTaxonomy } from "@/sanity/lib/content";
import { normalizeFilters } from "@/lib/filters";
import { metadata } from "@/lib/seo";
import { Listing } from "./Listing";

export async function taxonomyMetadata(kind, { params, searchParams }) {
  const { slug } = await params;
  const item = await getTaxonomy(kind, slug);
  if (!item) notFound();
  const path = "/" + (kind === "category" ? "categories" : "tags") + "/" + encodeURIComponent(slug);
  return metadata({
    path,
    title: item.name + " articles",
    description: item.description || "Articles about " + item.name + ".",
    index: Object.keys(await searchParams).length === 0,
  });
}

export async function Taxonomy({ kind, params, searchParams }) {
  const { slug } = await params;
  const item = await getTaxonomy(kind, slug);
  if (!item) notFound();
  const filters = normalizeFilters(await searchParams);
  return <Listing kind={kind} taxonomy={item} filters={{ ...filters, [kind]: slug }} />;
}
