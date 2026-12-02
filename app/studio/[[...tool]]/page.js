import Link from "next/link";
import { site } from "@/config/site";
import { NextStudio } from "next-sanity/studio";
import studioConfig from "@/sanity.config";
import { readEnvironment } from "@/lib/env";
export { viewport } from "next-sanity/studio";
export const metadata = {
  title: "Editorial Studio",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";
export default function Studio() {
  if (readEnvironment().mode === "fixtures")
    return (
      <main
        style={{
          maxWidth: "40rem",
          margin: "10vh auto",
          padding: "1.5rem",
          font: "16px/1.65 system-ui",
        }}
      >
        <p>{site.name}</p>
        <h1>Connect Sanity Studio</h1>
        <p>
          This site is running with local sample articles. To edit content, set your Sanity project ID
          and dataset, switch <code>CONTENT_MODE</code> to <code>sanity</code>, then restart the app.
        </p>
        <p>The deployment guide in the project covers account setup and trusted origins.</p>
        <Link href="/">Return to the publication</Link>
      </main>
    );
  return <NextStudio config={studioConfig} />;
}
