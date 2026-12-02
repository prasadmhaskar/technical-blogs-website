import { readEnvironment } from "@/lib/env";
export default function robots() {
  const { indexable, origin } = readEnvironment();
  return {
    rules: indexable
      ? { userAgent: "*", allow: "/", disallow: ["/studio", "/api/", "/preview/"] }
      : { userAgent: "*", disallow: "/" },
    ...(indexable ? { sitemap: origin + "/sitemap.xml" } : {}),
  };
}
