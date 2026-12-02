import { site } from "../config/site.js";
import { articlePath } from "./urls.js";
export function escapeXml(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(
      /[<>&'"]/g,
      (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c],
    );
}
export function rss(origin, articles) {
  const items = articles.map((article) => {
    const url = escapeXml(origin + articlePath(article.slug));
    return `<item><title>${escapeXml(article.title)}</title><description>${escapeXml(article.description)}</description><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>${article.category ? "<category>" + escapeXml(article.category) + "</category>" : ""}</item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(site.name)}</title><description>${escapeXml(site.description)}</description><language>${site.language}</language><link>${escapeXml(origin)}/</link><atom:link href="${escapeXml(origin)}/feed.xml" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`;
}
