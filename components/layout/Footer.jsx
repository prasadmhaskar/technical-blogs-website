import Link from "next/link";
import { Rss } from "lucide-react";
import { Brand } from "./Identity";
import { site } from "@/config/site";

export function Footer({ socials, fixtures }) {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <div>
          <Brand />
          <p>
            © {new Date().getUTCFullYear()} {site.author}
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/blogs">Articles</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/about">About</Link>
          {socials.map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              {name}
            </a>
          ))}
          <a href="/feed.xml">
            <Rss size={14} />
            RSS
          </a>
        </nav>
      </div>
      {fixtures && (
        <div className="shell fixture-note">Local edition · Sample articles for development</div>
      )}
    </footer>
  );
}
