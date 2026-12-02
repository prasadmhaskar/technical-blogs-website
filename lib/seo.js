import { site } from "@/config/site";
import { readEnvironment } from "./env";
import { pageMetadata, jsonLd } from "./metadata";
import { safeUrl, articlePath } from "./urls";
import { imageUrl } from "@/sanity/lib/image";

export function metadata(options = {}) {
  const { origin, indexable } = readEnvironment();
  return pageMetadata({ ...options, origin, index: indexable && options.index !== false });
}

export function articleMetadata(article) {
  const { origin } = readEnvironment();
  const image = imageUrl(article.ogImage, 1200) || imageUrl(article.coverImage, 1200);
  return metadata({
    path: articlePath(article.slug),
    type: "article",
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.description,
    image: image && new URL(image, origin).href,
    publishedTime: article.publishedAt,
    modifiedTime: article.lastContentUpdatedAt || article._updatedAt,
  });
}

export function personLd(author) {
  const { origin } = readEnvironment();
  return {
    "@type": "Person",
    "@id": origin + "/about#author",
    name: author?.name || site.author,
    url: origin + "/about",
    sameAs: [
      author?.githubUrl || site.githubUrl,
      author?.linkedinUrl || site.linkedinUrl,
      author?.websiteUrl || site.portfolioUrl,
    ]
      .map((url) => safeUrl(url))
      .filter(Boolean),
  };
}

export function StructuredData({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
