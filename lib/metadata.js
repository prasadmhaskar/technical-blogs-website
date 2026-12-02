import { site } from "../config/site.js";

export const publicationTitle = (title) =>
  title ? title + " | " + site.name : site.name + " by " + site.author;

export function pageMetadata({
  origin,
  path = "/",
  title,
  description = site.description,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  index = true,
}) {
  const url = new URL(path, origin).href;
  const socialImage = image || new URL("/publication-image", origin).href;
  const fullTitle = publicationTitle(title);
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url, types: { "application/rss+xml": new URL("/feed.xml", origin).href } },
    robots: { index, follow: index },
    openGraph: {
      type,
      siteName: site.name,
      title: fullTitle,
      description,
      url,
      locale: "en_US",
      images: [{ url: socialImage, alt: title || site.name }],
      ...(type === "article" ? { publishedTime, modifiedTime, authors: [site.author] } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [socialImage] },
  };
}

export function jsonLd(data) {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0"),
  );
}
