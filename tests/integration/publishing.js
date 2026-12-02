import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { encodeSignatureHeader } from "@sanity/webhook";
import { documents } from "../../fixtures/documents.js";

const origin = "http://127.0.0.1:3110";
test(
  "Next and the Sanity client serve and withdraw content through signed revalidation",
  { timeout: 300000 },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "bitaxiom-cms-"));
    const state = join(dir, "dataset.json");
    const env = {
      ...process.env,
      PUBLICATION_CMS_TEST: "1",
      PUBLICATION_TEST_DATA: state,
      CONTENT_MODE: "sanity",
      NEXT_PUBLIC_SITE_URL: "https://publication.test",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "localcheck",
      NEXT_PUBLIC_SANITY_DATASET: "production",
      SANITY_API_READ_TOKEN: randomBytes(20).toString("hex"),
      SANITY_REVALIDATE_SECRET: randomBytes(24).toString("hex"),
      NEXT_TELEMETRY_DISABLED: "1",
      NODE_OPTIONS: "--import=" + new URL("./mock-content-lake.js", import.meta.url).href,
    };
    const records = structuredClone(documents.filter((d) => d._type !== "article"));
    const record = structuredClone(documents.find((d) => d._type === "article"));
    Object.assign(record, {
      _id: "integration-note",
      title: "Publishing integration article",
      slug: { current: "publish-check" },
    });
    delete record.coverImage;
    const persist = () => writeFile(state, JSON.stringify(records));
    const next = (...args) =>
      spawn(process.execPath, ["node_modules/next/dist/bin/next", ...args], {
        env,
        stdio: ["ignore", "pipe", "pipe"],
      });
    const get = (path, cookie) =>
      fetch(origin + path, {
        redirect: "manual",
        headers: {
          "user-agent": "Googlebot",
          ...(cookie ? { cookie } : {}),
        },
      });
    async function notify(type) {
      const data = JSON.stringify({ _type: type });
      const signature = await encodeSignatureHeader(data, Date.now(), env.SANITY_REVALIDATE_SECRET);
      const response = await fetch(origin + "/api/revalidate", {
        method: "POST",
        body: data,
        headers: { "content-type": "application/json", "sanity-webhook-signature": signature },
      });
      assert.equal(response.status, 200);
    }
    let server;
    try {
      await persist();
      const build = next("build");
      let log = "";
      build.stdout.on("data", (chunk) => {
        log += chunk;
      });
      build.stderr.on("data", (chunk) => {
        log += chunk;
      });
      assert.equal((await once(build, "exit"))[0], 0, log);
      log = "";
      server = next("start", "--hostname", "127.0.0.1", "--port", "3110");
      server.stdout.on("data", (chunk) => {
        log += chunk;
      });
      server.stderr.on("data", (chunk) => {
        log += chunk;
      });
      let ready = false;
      for (let attempt = 0; attempt < 100; attempt++) {
        if (server.exitCode !== null) throw Error(log);
        try {
          if ((await get("/robots.txt")).ok) {
            ready = true;
            break;
          }
        } catch {}
        await delay(100);
      }
      assert.ok(ready, log);
      await t.test("empty public dataset and missing URL", async () => {
        const home = await (await get("/")).text();
        assert.match(home, /The first article is on its way/);
        assert.doesNotMatch(home, /class="topic-box"|class="featured-grid"/);
        assert.equal((await get("/blogs/publish-check")).status, 404);
        const studio = await get("/studio");
        assert.equal(studio.status, 200);
        const shell = await studio.text();
        assert.match(shell, /core\.sanity-cdn\.com\/bridge\.js/);
        assert.doesNotMatch(shell, /Connect Sanity Studio/);
      });
      await t.test(
        "publishing invalidates a cached missing slug, listings, sitemap and feed",
        async () => {
          records.push(record);
          await persist();
          await notify("article");
          for (const path of ["/", "/blogs", "/blogs/publish-check", "/feed.xml"]) {
            const response = await get(path);
            assert.equal(response.status, 200, path);
            assert.match(await response.text(), /Publishing integration article/, path);
          }
          const home = await (await get("/")).text();
          assert.match(home, /class="featured-grid"/);
          assert.doesNotMatch(home, /class="featured-support"|id="latest-heading"/);
          assert.match(home, /class="topic-box"/);
          assert.doesNotMatch(home, /href="\/categories\/applied-ai"/);
          assert.match(
            await (await get("/sitemap.xml")).text(),
            /https:\/\/publication.test\/blogs\/publish-check/,
          );
        },
      );
      await t.test(
        "an existing page stays cached until a signed edit, including reference changes",
        async () => {
          record.title = "Revised publishing integration article";
          await persist();
          assert.doesNotMatch(
            await (await get("/blogs/publish-check")).text(),
            /Revised publishing integration article/,
          );
          await notify("article");
          assert.match(
            await (await get("/blogs/publish-check")).text(),
            /Revised publishing integration article/,
          );
          const category = records.find((d) => d._id === record.category._ref);
          category.name = "Renamed integration category";
          await persist();
          await notify("category");
          assert.match(
            await (await get("/blogs/publish-check")).text(),
            /Renamed integration category/,
          );
        },
      );
      await t.test(
        "signed-in pane preview is private and uses drafts while public pages keep the published title",
        async () => {
          const previewSecret = randomBytes(20).toString("hex");
          records.push({
            ...record,
            _id: "drafts." + record._id,
            title: "Private editorial working title",
          });
          records.push({
            _id: "drafts.iframe-secret",
            _type: "sanity.previewUrlSecret",
            secret: previewSecret,
            source: "sanity-plugin-iframe-pane",
            studioUrl: origin + "/studio",
            userId: "test-editor",
            _updatedAt: new Date().toISOString(),
          });
          await persist();
          assert.equal((await get("/preview/publish-check")).status, 404);
          const activation = new URLSearchParams({
            "sanity-preview-secret": previewSecret,
            "sanity-preview-pathname": "/preview/publish-check",
          });
          const invalid = new URLSearchParams(activation);
          invalid.set("sanity-preview-secret", "invalid-test-grant");
          assert.equal((await get("/api/draft-mode/enable?" + invalid)).status, 401);
          const response = await get("/api/draft-mode/enable?" + activation);
          assert.ok([303, 307].includes(response.status), "Draft activation status " + response.status);
          const cookie = response.headers
            .getSetCookie()
            .map((value) => value.split(";")[0])
            .join("; ");
          const draft = await get("/preview/publish-check", cookie);
          assert.match(draft.headers.get("cache-control"), /no-store/);
          assert.match(await draft.text(), /Private editorial working title/);
          assert.doesNotMatch(
            await (await get("/blogs/publish-check", cookie)).text(),
            /Private editorial working title/,
          );
          const exit = await fetch(origin + "/api/draft-mode/disable", {
            method: "POST",
            redirect: "manual",
            headers: { origin, cookie },
          });
          assert.equal(exit.status, 303);
          assert.match(exit.headers.getSetCookie().join(" "), /__prerender_bypass=/);
        },
      );
      await t.test(
        "renaming expires the old URL and withdrawal removes the page and feed entry",
        async () => {
          record.slug = { current: "changed-note" };
          await persist();
          await notify("article");
          assert.equal((await get("/blogs/publish-check")).status, 404);
          assert.equal((await get("/blogs/changed-note")).status, 200);
          records.splice(records.indexOf(record), 1);
          await persist();
          await notify("article");
          assert.equal((await get("/blogs/changed-note")).status, 404);
          assert.doesNotMatch(await (await get("/feed.xml")).text(), /changed-note|Private editorial/);
          assert.doesNotMatch(await (await get("/sitemap.xml")).text(), /changed-note|publish-check/);
          assert.match(await (await get("/")).text(), /The first article is on its way/);
        },
      );
      await t.test("two editorial picks and the fallback when no articles are marked featured", async () => {
        const articles = ["first", "second", "third"].map((slug, index) => ({
          ...record,
          _id: "test-" + slug,
          title: slug + " story",
          slug: { current: slug },
          featured: index < 2,
        }));
        records.push(...articles);
        await persist();
        await notify("article");
        const home = await (await get("/")).text();
        assert.equal(home.match(/class="article-card"/g)?.length, 2);
        assert.equal(home.match(/class="note-row"/g)?.length, 1);
        assert.match(home, /class="featured-support"/);
        for (const article of articles) article.featured = false;
        await persist();
        await notify("article");
        const fallback = await (await get("/")).text();
        assert.equal(fallback.match(/class="article-card"/g)?.length, 3);
        assert.doesNotMatch(fallback, /id="latest-heading"/);
      });
    } finally {
      if (server && server.exitCode === null) {
        const closed = once(server, "exit");
        server.kill();
        await closed;
      }
      await rm(dir, { recursive: true, force: true });
    }
  },
);
