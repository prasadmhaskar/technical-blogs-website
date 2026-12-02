// Preloaded only in the isolated test build and server. Next still owns the fetch cache.
import { readFile } from "node:fs/promises";
import { evaluate, parse } from "groq-js";
const originalFetch = globalThis.fetch;

globalThis.fetch = async function localCmsTransport(input, init) {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (url.hostname !== "localcheck.api.sanity.io") {
    if (url.hostname.endsWith(".sanity.io"))
      throw new Error("Publishing tests must stay on the mock CMS transport.");
    return originalFetch(input, init);
  }
  const request = new Request(input, init);
  if (!url.pathname.endsWith("/data/query/production"))
    return new Response("Unknown mock resource", { status: 404 });
  const perspective = url.searchParams.get("perspective");
  if (
    perspective !== "published" &&
    request.headers.get("authorization") !== "Bearer " + process.env.SANITY_API_READ_TOKEN
  ) {
    return new Response("Unauthorized", { status: 401 });
  }
  const all = JSON.parse(await readFile(process.env.PUBLICATION_TEST_DATA, "utf8"));
  const published = all.filter((d) => !d._id.startsWith("drafts.") && !d._id.startsWith("versions."));
  let dataset = published;
  if (perspective === "raw") dataset = all;
  if (perspective === "drafts") {
    const byId = new Map(published.map((doc) => [doc._id, doc]));
    for (const doc of all.filter((d) => d._id.startsWith("drafts."))) {
      const id = doc._id.slice(7);
      byId.set(id, { ...doc, _id: id });
    }
    dataset = [...byId.values()];
  }
  let query, params;
  if (request.method === "POST") ({ query, params = {} } = await request.json());
  else {
    query = url.searchParams.get("query");
    params = Object.fromEntries(
      [...url.searchParams]
        .filter(([k]) => k.startsWith("$"))
        .map(([k, v]) => [k.slice(1), JSON.parse(v)]),
    );
  }
  const value = await evaluate(parse(query, { params }), { dataset, params });
  return Response.json({ result: await value.get(), ms: 1 });
};
