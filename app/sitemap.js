import { getSitemap } from "@/sanity/lib/content";
import { readEnvironment } from "@/lib/env";
import { articlePath } from "@/lib/urls";

export const revalidate = 300;
export default async function sitemap() {
  const { origin } = readEnvironment();
  const { articles, categories, tags } = await getSitemap();
  return [
    ...["/", "/blogs", "/projects", "/about"].map((path) => ({ url: origin + path })),
    ...articles.map((article) => ({
      url: origin + articlePath(article.slug),
      lastModified: article.updated,
    })),
    ...categories.map((category) => ({
      url: origin + "/categories/" + encodeURIComponent(category.slug),
    })),
    ...tags.map((tag) => ({ url: origin + "/tags/" + encodeURIComponent(tag.slug) })),
  ];
}
