import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { site } from "@/config/site";
import { readEnvironment } from "@/lib/env";
import { getAuthor } from "@/sanity/lib/content";
import { safeUrl } from "@/lib/urls";
import "./publication.css";

const geist = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});
const serif = localFont({
  src: "../../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
  variable: "--font-accent",
  style: "italic",
  display: "swap",
});

export const revalidate = 300;
export default async function PublicLayout({ children }) {
  const author = await getAuthor();
  const socials = [
    ["GitHub", safeUrl(author?.githubUrl) || safeUrl(site.githubUrl)],
    ["LinkedIn", safeUrl(author?.linkedinUrl) || safeUrl(site.linkedinUrl)],
  ].filter(([, href]) => href);
  return (
    <div className={geist.variable + " " + serif.variable + " publication"}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation socials={socials} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer socials={socials} fixtures={readEnvironment().mode === "fixtures"} />
      {process.env.VERCEL_ENV === "production" && <Analytics />}
    </div>
  );
}
