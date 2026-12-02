import { rss } from "@/lib/rss";
import { readEnvironment } from "@/lib/env";
import { getFeed } from "@/sanity/lib/content";
export const dynamic = "force-static";
export const revalidate = 300;
export async function GET() {
  return new Response(rss(readEnvironment().origin, await getFeed()), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
