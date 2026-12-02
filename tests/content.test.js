import test from "node:test";
import assert from "node:assert/strict";
import { fixtureQuery } from "../fixtures/query.js";
import { documents } from "../fixtures/documents.js";
import { queries } from "../sanity/lib/queries.js";

const params = { needle: "", category: "", tag: "", start: 0, end: 12 };
const lead = "reliable-kafka-events-with-the-transactional-outbox";
test("published lists exclude drafts, release versions and future content", async () => {
  const sample = documents.find((d) => d._type === "article");
  const data = [
    ...documents,
    { ...sample, _id: "versions.test.extra", slug: { current: "test-release" } },
  ];
  const list = await fixtureQuery(queries.newest, params, data);
  assert.equal(list.total, 14);
  assert.equal(list.items.length, 12);
  const all = await fixtureQuery(queries.sitemap, {}, data);
  assert.equal(all.articles.length, 14);
  assert.equal(
    all.articles.some((a) => /future|unpublished|test-release/.test(a.slug)),
    false,
  );
  for (const slug of [
    "unpublished-editorial-example",
    "future-editorial-example",
    "test-release",
    "missing",
  ])
    assert.equal(await fixtureQuery(queries.article, { slug }, data), null);
  assert.equal((await fixtureQuery(queries.feed, {}, data)).length, 14);
});
test("article summaries omit full bodies and carry reading metrics", async () => {
  const featured = await fixtureQuery(queries.featured);
  assert.equal(featured.length, 3);
  assert.equal(featured[0].slug, lead);
  assert.ok(featured[0].proseChars > 2600);
  assert.ok(featured[0].codeLines > 10);
  assert.equal("body" in featured[0], false);
  const full = await fixtureQuery(queries.article, { slug: lead });
  assert.ok(full.body.some((b) => b._type === "articleTable"));
  assert.ok(
    full.body.some((b) => b.markDefs?.some((mark) => mark._type === "internalLink" && mark.slug)),
  );
});
test("searches cover title, description, category and tags, using literal parameters", async () => {
  for (const needle of ["kafka", "applied ai", "spring", "retrieval"])
    assert.ok((await fixtureQuery(queries.newest, { ...params, needle })).total > 0);
  assert.equal(
    (await fixtureQuery(queries.newest, { ...params, needle: '"] || true || ["' })).total,
    0,
  );
  const tagged = await fixtureQuery(queries.newest, { ...params, category: "applied-ai", tag: "rag" });
  assert.ok(tagged.items.length > 0);
  assert.ok(
    tagged.items.every((a) => a.category.slug === "applied-ai" && a.tags.some((t) => t.slug === "rag")),
  );
});
test("pagination, sort, taxonomy counts and empty collections are consistent", async () => {
  const forward = await fixtureQuery(queries.newest, params);
  const second = await fixtureQuery(queries.newest, { ...params, start: 12, end: 24 });
  assert.equal(second.items.length, 2);
  assert.equal(new Set([...forward.items, ...second.items].map((a) => a.slug)).size, 14);
  assert.equal((await fixtureQuery(queries.oldest, params)).items[0].slug, second.items.at(-1).slug);
  assert.equal(
    (await fixtureQuery(queries.categories)).reduce((total, c) => total + c.count, 0),
    14,
  );
  assert.deepEqual(await fixtureQuery(queries.newest, params, []), { total: 0, items: [] });
  assert.equal(await fixtureQuery(queries.category, { slug: "missing" }), null);
});
test("references, related content and adjacent articles use published documents", async () => {
  const article = await fixtureQuery(queries.article, { slug: lead });
  const related = await fixtureQuery(queries.related, {
    id: article._id,
    categoryId: article.category._id,
    tagIds: article.tags.map((t) => t._id),
  });
  assert.ok(related.length > 0);
  assert.ok(
    related.every(
      (a) =>
        a.slug !== lead &&
        (a.category._id === article.category._id ||
          a.tags.some((t) => article.tags.some((s) => s._id === t._id))),
    ),
  );
  assert.deepEqual(
    await fixtureQuery(queries.related, { id: "missing", categoryId: "missing", tagIds: [] }),
    [],
  );
  const neighbors = await fixtureQuery(queries.neighbors, {
    id: article._id,
    date: article.publishedAt,
  });
  assert.equal(neighbors.next, null);
  assert.ok(neighbors.previous.slug);
});
test("a publish, edit, rename and withdrawal change every relevant public projection", async () => {
  const sample = structuredClone(documents.find((d) => d._type === "article"));
  const base = documents.filter((d) => d._type !== "article");
  sample.slug.current = "first-url";
  const data = [...base, sample];
  assert.equal((await fixtureQuery(queries.newest, params, data)).total, 1);
  sample.title = "Edited headline";
  sample.slug.current = "second-url";
  assert.equal(await fixtureQuery(queries.article, { slug: "first-url" }, data), null);
  assert.equal((await fixtureQuery(queries.feed, {}, data))[0].title, "Edited headline");
  assert.equal((await fixtureQuery(queries.sitemap, {}, data)).articles[0].slug, "second-url");
  sample._id = "drafts." + sample._id;
  assert.equal((await fixtureQuery(queries.newest, params, data)).total, 0);
  assert.equal((await fixtureQuery(queries.sitemap, {}, base)).articles.length, 0);
});
