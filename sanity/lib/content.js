import "server-only";
import { cache } from "react";
import { readEnvironment } from "@/lib/env";
import { PAGE_SIZE } from "@/lib/filters";
import { site } from "@/config/site";
import { FEATURED_LIMIT, queries } from "./queries";
import { CONTENT_TAG, publicClient } from "./client";

async function read(query, params = {}) {
  if (readEnvironment().mode === "fixtures") {
    const { fixtureQuery } = await import("@/fixtures/query");
    return fixtureQuery(query, params);
  }
  return publicClient().fetch(query, params, {
    cache: "force-cache",
    next: { revalidate: 300, tags: [CONTENT_TAG] },
  });
}

export const getCategories = cache(() => read(queries.categories));
export const getTags = cache(() => read(queries.tags));
export const getAuthor = cache(() => read(queries.author, { slug: site.authorSlug }));
export const getArticle = cache((slug) => read(queries.article, { slug }));
export const getHomeArticles = cache(async () => {
  const latestLimit = 5;
  const [picks, recent] = await Promise.all([
    read(queries.featured),
    read(queries.latest, { limit: latestLimit + FEATURED_LIMIT }),
  ]);
  const featured = picks.length ? picks : recent.slice(0, FEATURED_LIMIT);
  const featuredSlugs = new Set(featured.map((article) => article.slug));
  const latest = recent.filter((article) => !featuredSlugs.has(article.slug)).slice(0, latestLimit);
  return { featured, latest };
});
export const getTaxonomy = cache((type, slug) =>
  read(type === "category" ? queries.category : queries.tag, { slug }),
);
export const getTagged = (tag) => read(queries.tagged, { tag });
export const getSitemap = () => read(queries.sitemap);
export const getFeed = () => read(queries.feed);

export async function getListing(filters) {
  const query = filters.sort === "oldest" ? queries.oldest : queries.newest;
  const params = { category: filters.category, tag: filters.tag, needle: filters.q.toLowerCase() };
  const page = filters.page;
  const start = (page - 1) * PAGE_SIZE;
  const result = await read(query, { ...params, start, end: start + PAGE_SIZE });
  return { ...result, page, pages: Math.ceil(result.total / PAGE_SIZE) };
}

export async function getConnections(article) {
  const [related, neighbors] = await Promise.all([
    read(queries.related, {
      id: article._id,
      categoryId: article.category?._id || "",
      tagIds: (article.tags || []).filter(Boolean).map((tag) => tag._id),
    }),
    read(queries.neighbors, { id: article._id, date: article.publishedAt }),
  ]);
  return { related, ...neighbors };
}
