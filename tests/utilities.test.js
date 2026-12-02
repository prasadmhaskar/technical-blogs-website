import test from "node:test";
import assert from "node:assert/strict";
import { readEnvironment } from "../lib/env.js";
import { articleHeadings, formatDate, readingMinutes } from "../lib/reading.js";
import { safeEmail, safeUrl } from "../lib/urls.js";
import { listingUrl, normalizeFilters } from "../lib/filters.js";
import { jsonLd, pageMetadata } from "../lib/metadata.js";
import { rss } from "../lib/rss.js";

test("reading time includes the cost of code and stays positive for empty articles", () => {
  assert.equal(readingMinutes(0), 1);
  assert.equal(readingMinutes(1100, 14), 2);
  assert.equal(readingMinutes(2201), 3);
});
test("heading IDs keep Unicode, resolve duplicates and avoid naturally suffixed collisions", () => {
  const body = ["Café", "Café", "Cafe-2", "索引", "!"].map((text, i) => ({
    _key: String(i),
    _type: "block",
    style: i % 2 ? "h3" : "h2",
    children: [{ text }],
  }));
  assert.deepEqual(
    articleHeadings(body).map((h) => h.id),
    ["cafe", "cafe-2", "cafe-2-2", "索引", "section"],
  );
});
test("dates are formatted in UTC and invalid inputs omit the date", () => {
  assert.equal(formatDate("bad"), "");
  assert.equal(formatDate(null), "");
  assert.equal(formatDate("2026-11-10T23:00:00-03:00"), "Nov 11, 2026");
});
test("URL and public email validation constrain rendered destinations", () => {
  assert.equal(safeUrl("https://github.com/prasadmhaskar"), "https://github.com/prasadmhaskar");
  assert.equal(safeUrl("/blogs/a", { relative: true }), "/blogs/a");
  for (const bad of [
    "javascript:void(0)",
    "data:text/html,test",
    "//host",
    "/\\host",
    "https://a:b@host",
    "/a\nb",
  ])
    assert.equal(safeUrl(bad, { relative: true }), null);
  assert.equal(safeEmail("author@site.test"), "author@site.test");
  assert.equal(safeEmail("a@site.test?bcc=x"), null);
});
test("search parameters are bounded, bookmarkable and consistently normalized", () => {
  assert.deepEqual(normalizeFilters({ q: ["  PG  ", "unused"], sort: "other", page: "1.9" }), {
    q: "PG",
    tag: "",
    category: "",
    sort: "newest",
    page: 1,
  });
  assert.equal(normalizeFilters({ page: "999999" }).page, 10000);
  assert.equal(normalizeFilters({ q: "a".repeat(200) }).q.length, 160);
  assert.equal(
    listingUrl(normalizeFilters({ q: "Java & SQL", page: "2" })),
    "/blogs?q=Java+%26+SQL&page=2",
  );
});
test("metadata uses the configured canonical origin, default image and explicit SEO values", () => {
  const meta = pageMetadata({
    origin: "https://publication.test",
    path: "/blogs/example",
    title: "An article",
  });
  assert.equal(meta.alternates.canonical, "https://publication.test/blogs/example");
  assert.equal(meta.openGraph.title, "An article | BitAxiom");
  assert.equal(meta.twitter.title, meta.openGraph.title);
  assert.deepEqual(meta.twitter.images, ["https://publication.test/publication-image"]);
  const edited = pageMetadata({
    origin: "https://publication.test",
    title: "Search title",
    description: "Custom summary",
    image: "https://cdn.sanity.io/real-image",
    type: "article",
    index: false,
  });
  assert.equal(edited.openGraph.description, "Custom summary");
  assert.equal(edited.robots.index, false);
});
test("structured data stays inside its JSON script and RSS escapes editorial text", () => {
  const original = { title: "</script> & data" };
  assert.equal(jsonLd(original).includes("<"), false);
  assert.deepEqual(JSON.parse(jsonLd(original)), original);
  const xml = rss("https://publication.test", [
    { title: "A & B", description: "<details>", slug: "a", publishedAt: "2026-01-01" },
  ]);
  assert.match(xml, /A &amp; B/);
  assert.match(xml, /&lt;details&gt;/);
});
test("real deployments require a CMS project and a stable HTTPS origin", () => {
  const base = {
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://publication.test",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "testproject",
  };
  assert.equal(readEnvironment(base).mode, "sanity");
  assert.equal(
    readEnvironment({ ...base, NEXT_PUBLIC_SITE_URL: undefined }).origin,
    "https://bitaxiom.vercel.app",
  );
  assert.throws(() => readEnvironment({ ...base, NEXT_PUBLIC_SANITY_PROJECT_ID: "" }));
  assert.throws(() => readEnvironment({ ...base, NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }));
  assert.throws(() =>
    readEnvironment({ ...base, NEXT_PUBLIC_SITE_URL: "https://publication.test/path" }),
  );
  assert.throws(() => readEnvironment({ ...base, NEXT_PUBLIC_SANITY_API_VERSION: "2025-02-31" }));
});
test("fixture production-mode QA is explicit, loopback only and rejected on Vercel", () => {
  const base = {
    NODE_ENV: "production",
    CONTENT_MODE: "fixtures",
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  };
  assert.throws(() => readEnvironment(base));
  assert.equal(readEnvironment({ ...base, ALLOW_FIXTURE_BUILD: "1" }).indexable, false);
  assert.throws(() => readEnvironment({ ...base, ALLOW_FIXTURE_BUILD: "1", VERCEL: "1" }));
  assert.throws(() =>
    readEnvironment({
      ...base,
      ALLOW_FIXTURE_BUILD: "1",
      NEXT_PUBLIC_SITE_URL: "https://publication.test",
    }),
  );
});
