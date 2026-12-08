import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { encodeSignatureHeader } from "@sanity/webhook";
import { projects } from "../../config/projects.js";
import { site } from "../../config/site.js";

const lead = "/blogs/reliable-kafka-events-with-the-transactional-outbox";
const title = "Reliable Kafka events with the transactional outbox";

test("homepage, navigation, discovery, filters and bookmarkable pagination", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("BitAxiom by Prasad Mhaskar");
  const header = page.getByRole("banner");
  const footer = page.getByRole("contentinfo");
  await expect(header.getByRole("link", { name: "BitAxiom home" })).toBeVisible();
  await expect(header.getByRole("link", { name: /GitHub|LinkedIn/i })).toHaveCount(0);
  await expect(footer.getByRole("link", { name: "BitAxiom home" })).toBeVisible();
  await expect(footer.getByRole("link", { name: "RSS" })).toHaveAttribute("href", "/feed.xml");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Engineering, Explained.");
  await expect(
    page.getByText("BACKEND ENGINEERING / DISTRIBUTED SYSTEMS / AI", { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Event-driven service architecture" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "Featured Articles",
    "Latest Articles",
    "Browse by Topic",
  ]);
  await expect(page.locator(".hero-description")).toHaveText(site.heroDescription);
  await expect(page.locator(".featured-grid > article")).toHaveCount(1);
  await expect(page.locator(".featured-support article")).toHaveCount(2);
  await expect(page.locator(".note-row")).toHaveCount(5);
  const storyLinks = await page.locator(".featured-grid h3 a, .note-row h3 a")
    .evaluateAll((links) => links.map((link) => link.pathname));
  expect(new Set(storyLinks).size).toBe(8);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "BitAxiom");
  await page.getByRole("link", { name: "Explore Articles" }).click();
  await expect(page.getByRole("heading", { name: "14 articles" })).toBeVisible();
  await expect(page.locator(".article-card")).toHaveCount(12);
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page.locator(".article-card")).toHaveCount(2);
  await expect(page).toHaveURL(/page=2/);
  await page.getByRole("searchbox").fill("retrieval");
  await page.getByLabel("Category", { exact: true }).selectOption("applied-ai");
  await page.getByLabel("Tag", { exact: true }).selectOption("rag");
  await page.getByLabel("Sort by").selectOption("oldest");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/q=retrieval.*category=applied-ai.*tag=rag.*sort=oldest/);
  await expect(page.locator(".article-card").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("retrieval");
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page.locator(".article-card")).toHaveCount(12);
  await page.goto("/blogs?q=no-such-article");
  await expect(page.getByRole("heading", { name: "No matching articles" })).toBeVisible();
  await page.goto("/blogs?category=missing");
  await expect(page.getByRole("heading", { name: "This topic is unavailable" })).toBeVisible();
});

test("homepage illustration respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/");
  const illustration = page.getByRole("img", { name: "Event-driven service architecture" });
  await expect(illustration).toBeVisible();
  for (const colorScheme of ["light", "dark"]) {
    await page.getByRole("switch", { name: "Light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
    await expect(page.locator(".theme-thumb")).toHaveCSS("transition-duration", "0s");
    const animations = await illustration.evaluate(
      (svg) => svg.getAnimations({ subtree: true }).length,
    );
    expect(animations, colorScheme).toBe(0);
  }
});

test("article copy, rich content, anchors, reading progress and canonical sharing", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(lead);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.locator(".article-heading .category-label")).toHaveText("Distributed Systems");
  await expect(page.getByRole("table")).toHaveCount(1);
  await expect(page.locator(".callout").first()).toBeVisible();
  await expect(page.locator(".code-line span[style]").first()).toBeVisible();
  const code = page.locator(".code-block").first();
  await code.getByRole("button", { name: "Copy code" }).click();
  await expect(code.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await code.locator("pre").innerText(),
  );
  const anchor = page.getByRole("navigation", { name: "Table of contents" }).getByRole("link").nth(1);
  await anchor.click();
  await expect(anchor).toHaveAttribute("aria-current", "location");
  expect(await page.locator(".reading-progress").evaluate((el) => el.style.transform)).not.toBe(
    "scaleX(0)",
  );
  await page.getByRole("button", { name: "Copy link" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "http://localhost:3000" + lead,
  );
  expect(await page.getByRole("link", { name: "Share on LinkedIn" }).getAttribute("href")).toContain(
    encodeURIComponent("http://localhost:3000" + lead),
  );
  await expect(page.getByRole("heading", { name: "Related articles" })).toBeVisible();
  expect(await page.locator("link[rel=canonical]").getAttribute("href")).toBe(
    "http://localhost:3000" + lead,
  );
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(data["@graph"].map((node) => node["@type"])).toEqual(["BlogPosting", "BreadcrumbList"]);
  expect(data["@graph"][0].publisher.name).toBe("BitAxiom");
});

test("theme choices persist, desktop shortcuts and mobile navigation work with a keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByRole("link", { name: "Search articles" });
  await expect(search).toHaveText("Search");
  const headerBox = await page.locator(".nav-inner").boundingBox();
  const searchBox = await search.boundingBox();
  expect(searchBox.y).toBe(headerBox.y);
  expect(searchBox.height).toBe(headerBox.height);
  await search.click({ position: { x: searchBox.width / 2, y: searchBox.height - 2 } });
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Home" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Engineering, Explained.");
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox")).toBeFocused();
  const theme = page.getByRole("switch", { name: "Light theme" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(theme).toBeChecked();
  await theme.press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  const themeBox = await theme.boundingBox();
  const mobileSearchBox = await search.boundingBox();
  expect(mobileSearchBox.x).toBeGreaterThan(390 / 2);
  expect(mobileSearchBox.x + mobileSearchBox.width).toBeLessThan(themeBox.x);
  await page.getByRole("button", { name: "Open navigation" }).focus();
  await page.keyboard.press("Enter");
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: /GitHub|LinkedIn/i })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await mobileNav.getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  await page.goto(lead);
  await page.locator(".mobile-toc summary").click();
  await expect(page.locator(".mobile-toc nav a").first()).toBeVisible();
});

test("project and portfolio buttons use the configured destinations", async ({ page }) => {
  await page.goto("/projects");
  const cards = page.getByRole("main").getByRole("article");
  await expect(cards.getByRole("heading", { level: 2 })).toHaveText([
    "DocMind AI",
    "Distributed Order Processing System",
    "Advanced Authentication System",
  ]);
  await expect(cards.getByRole("heading", { name: "Key Features" })).toHaveCount(3);
  await expect(cards.getByRole("link", { name: "Live Demo" })).toHaveCount(1);
  await expect(cards.first().getByRole("link", { name: "Live Demo" })).toHaveAttribute(
    "href", site.docMindLiveUrl,
  );
  for (const project of projects) {
    const repo = page.locator("#" + project.slug).getByRole("link", { name: "View on GitHub" });
    await expect(repo).toHaveAttribute("href", project.githubUrl);
  }
  await expect(cards.locator('a[target="_blank"][rel~="noopener"][rel~="noreferrer"]')).toHaveCount(4);
  await page.goto("/about");
  const portrait = page.locator(".profile-panel").getByRole("img", { name: site.author });
  await expect(portrait).toBeVisible();
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Technical interests", exact: true })).toHaveCount(0);
  await expect(page.getByText(/^On BitAxiom, I write about/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Technical skills" })).toBeVisible();
  await expect(page.locator('main a[href^="/projects#"]')).toHaveCount(0);
  const explore = page.getByRole("region", { name: "Explore More" });
  await expect(explore.getByRole("link", { name: "View Portfolio" })).toHaveAttribute(
    "href", site.portfolioUrl,
  );
  await expect(explore.getByRole("link", { name: "Chat with My AI Assistant" })).toHaveAttribute(
    "href", site.docMindChatUrl,
  );
  await expect(explore.locator('a[target="_blank"][rel~="noopener"][rel~="noreferrer"]')).toHaveCount(2);
});

for (const width of [360, 390, 640, 768, 1024, 1440, 1920]) {
  test("layout, images and hydration at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    for (const path of ["/", "/blogs", lead, "/projects", "/about"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      const layout = await page.evaluate(async () => {
        const images = Array.from(document.querySelectorAll("main img"));
        for (const image of images) {
          image.loading = "eager";
        }
        await Promise.all(images.map((image) => image.decode().catch(() => {})));
        const { left, right } = document.querySelector("main > .shell").getBoundingClientRect();
        return {
          width: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          left,
          right,
          badImages: images.filter((image) => !image.naturalWidth).map((image) => image.src),
        };
      });
      expect(layout.scroll, path).toBeLessThanOrEqual(layout.width + 1);
      expect(layout.left, path).toBeGreaterThan(0);
      expect(layout.left, path).toBeLessThanOrEqual(32);
      expect(layout.width - layout.right, path).toBeCloseTo(layout.left, 0);
      expect(layout.badImages, path).toEqual([]);
      if (path === lead) {
        const cover = await page.locator(".article-cover img").boundingBox();
        expect(cover.width).toBeCloseTo(layout.right - layout.left, 0);
        if (width >= 1440) {
          const reading = await page.locator(".reading-layout").boundingBox();
          const contents = await page.locator(".desktop-toc").boundingBox();
          const article = await page.locator(".prose").boundingBox();
          expect(reading.width).toBeGreaterThan(1080);
          expect(reading.x + reading.width / 2).toBeCloseTo(layout.width / 2, 0);
          expect(contents.x + contents.width).toBeCloseTo(reading.x + reading.width, 0);
          expect(article.width).toBeLessThan(1000);
        }
      }
      if (path === "/" && width > 600 && width <= 900) {
        const leadCard = page.locator(".featured-grid > article");
        const [cover, copy] = await Promise.all([
          leadCard.locator(".cover-link").boundingBox(),
          leadCard.locator(".card-copy").boundingBox(),
        ]);
        expect(copy.width).toBeGreaterThan(cover.width);
      }
    }
    expect(errors).toEqual([]);
  });
}

for (const colorScheme of ["light", "dark"]) {
  test("accessibility on home, article, projects and about in " + colorScheme + " mode", async ({ page }) => {
    await page.addInitScript(mode => localStorage.setItem("en-theme", mode), colorScheme);
    for (const path of ["/", lead, "/projects", "/about"]) {
      await page.goto(path);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
        path,
      ).toEqual([]);
    }
  });
}

test("every sitemap URL and public internal article link resolves", async ({ request, page }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(locations).toHaveLength(33);
  expect(locations.some((p) => /studio|preview|\/api\//.test(p))).toBe(false);
  await page.goto(lead);
  const links = await page.locator('a[href^="/"]').evaluateAll((nodes) => nodes.map((a) => a.pathname));
  for (const pathname of new Set([...locations, ...links]))
    expect((await request.get(pathname)).status(), pathname).toBe(200);
  const feed = await request.get("/feed.xml");
  expect(feed.headers()["content-type"]).toMatch(/rss/);
  const feedXml = await feed.text();
  expect(feedXml).toContain("<channel><title>BitAxiom</title>");
  expect(feedXml.match(/<item>/g)).toHaveLength(14);
  expect((await request.get("/publication-image")).headers()["content-type"]).toBe("image/png");
});

test("missing articles, unpublished content, draft previews and Studio boundaries", async ({
  request,
  page,
}) => {
  for (const path of [
    "/blogs/unavailable",
    "/blogs/unpublished-editorial-example",
    "/blogs/future-editorial-example",
    "/categories/unavailable",
    "/tags/unavailable",
    "/preview/unpublished-editorial-example",
  ]) {
    const response = await request.get(path, { headers: { "User-Agent": "Googlebot" } });
    expect(response.status(), path).toBe(404);
  }
  await page.goto("/studio");
  await expect(page.getByRole("heading", { name: "Connect Sanity Studio" })).toBeVisible();
  await expect(page.locator(".site-header")).toHaveCount(0);
  expect((await request.get("/studio")).headers()["x-robots-tag"]).toContain("noindex");
  expect((await request.get("/api/draft-mode/enable")).status()).toBe(503);
  expect(
    (
      await request.post("/api/draft-mode/disable", { headers: { origin: "https://unrelated.test" } })
    ).status(),
  ).toBe(403);
});

test("webhook validates the official signature and only recognizes publication document types", async ({
  request,
}) => {
  const payload = JSON.stringify({ _type: "article" });
  const secret = "test-server-only-webhook";
  const send = (data, signature) =>
    request.post("/api/revalidate", {
      data,
      headers: {
        "Content-Type": "application/json",
        ...(signature ? { "sanity-webhook-signature": signature } : {}),
      },
    });
  expect((await send(payload)).status()).toBe(401);
  expect(
    (await send(payload, await encodeSignatureHeader(payload, Date.now(), "incorrect"))).status(),
  ).toBe(401);
  expect((await send(payload, await encodeSignatureHeader(payload, Date.now(), secret))).status()).toBe(
    200,
  );
  const other = JSON.stringify({ _type: "unknown", tag: "anything" });
  expect((await send(other, await encodeSignatureHeader(other, Date.now(), secret))).status()).toBe(
    400,
  );
});
