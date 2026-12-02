import Link from "next/link";
import { site } from "@/config/site";

export default function NotFound() {
  return (
    <main
      style={{
        maxWidth: "44rem",
        margin: "12vh auto",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <p>{site.name} · 404</p>
      <h1>Page not found</h1>
      <p>This address may have changed, or the article may no longer be published.</p>
      <Link href="/blogs">Browse all articles</Link>
    </main>
  );
}
