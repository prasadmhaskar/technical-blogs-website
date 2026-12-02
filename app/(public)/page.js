import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Braces,
  CircuitBoard,
  Database,
  FolderCode,
  Layers3,
  Network,
  ScanText,
  ShieldCheck,
} from "lucide-react";
import { getAuthor, getCategories, getFeatured, getLatest } from "@/sanity/lib/content";
import { ArticleCard, Category, DateAndTime, EmptyState } from "@/components/blog/Elements";
import { Monogram, SocialIcon } from "@/components/layout/Identity";
import { site } from "@/config/site";
import { projects } from "@/config/projects";
import { articlePath, safeUrl } from "@/lib/urls";

const topicIcons = {
  network: Network,
  cpu: CircuitBoard,
  database: Database,
  code: Braces,
  "distributed-systems": Network,
  "applied-ai": CircuitBoard,
  databases: Database,
  "backend-engineering": Braces,
};
export default async function Home() {
  const [featured, latest, categories, author] = await Promise.all([
    getFeatured(),
    getLatest(5),
    getCategories(),
    getAuthor(),
  ]);
  const github = safeUrl(author?.githubUrl) || safeUrl(site.githubUrl);
  const linkedin = safeUrl(author?.linkedinUrl) || safeUrl(site.linkedinUrl);
  return (
    <div className="shell">
      <section className="hero">
        <div className="hero-copy">
          <div className="byline-label">
            <span className="blue-rule" /> A publication by{" "}
            <Link href="/about">{author?.name || site.author}</Link>
            <span className="hero-social">
              {github && (
                <a href={github} aria-label={(author?.name || site.author) + " on GitHub"}>
                  <SocialIcon name="GitHub" size={17} />
                </a>
              )}
              {linkedin && (
                <a href={linkedin} aria-label={(author?.name || site.author) + " on LinkedIn"}>
                  <SocialIcon name="LinkedIn" />
                </a>
              )}
            </span>
          </div>
          <h1>
            Engineering
            <br />
            <em>beyond tutorials.</em>
          </h1>
          <p>
            Practical notes on backend engineering, distributed systems, and AI. A closer look at
            implementation details and the trade-offs behind them.
          </p>
          <div className="actions">
            <Link href="/blogs" className="button primary">
              <BookOpen size={16} />
              Explore articles
            </Link>
            <Link href="/projects" className="button">
              <FolderCode size={16} />
              View projects
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src="/art/hero.webp"
            width={1152}
            height={768}
            sizes="(max-width: 760px) 94vw, 490px"
            alt="Exploded isometric drawing of three blue engineering layers"
            preload
          />
        </div>
      </section>
      <section className="section featured-section" aria-labelledby="featured-heading">
        <div className="section-heading">
          <h2 id="featured-heading">Featured articles</h2>
          <Link className="text-link" href="/blogs">
            View all articles
          </Link>
        </div>
        {featured.length ? (
          <div className="card-grid">
            {featured.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        ) : (
          <EmptyState title="The first article is on its way">
            Published articles will appear here. In the meantime, explore the engineering{" "}
            <Link href="/projects">projects</Link>.
          </EmptyState>
        )}
      </section>
      <div className="split-section section">
        <section aria-labelledby="latest-heading">
          <div className="section-heading">
            <h2 id="latest-heading">Latest notes</h2>
            <Link className="text-link" href="/blogs">
              Browse archive
            </Link>
          </div>
          {latest.length ? (
            latest.map((article) => (
              <article className="note-row" key={article._id}>
                <Category category={article.category} />
                <h3>
                  <Link href={articlePath(article.slug)}>{article.title}</Link>
                </h3>
                <DateAndTime article={article} />
              </article>
            ))
          ) : (
            <p className="muted">New articles will appear here when published.</p>
          )}
        </section>
        <aside className="topic-box">
          <h2>Browse by topic</h2>
          {categories.length ? (
            <ul>
              {categories.map((category) => {
                const Icon = Object.hasOwn(topicIcons, category.icon)
                  ? topicIcons[category.icon]
                  : Object.hasOwn(topicIcons, category.slug)
                    ? topicIcons[category.slug]
                    : Layers3;
                return (
                  <li key={category.slug}>
                    <Link href={"/categories/" + encodeURIComponent(category.slug)}>
                      <Icon size={17} />
                      {category.name}
                      <span>{category.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted">Topics appear as the publication grows.</p>
          )}
        </aside>
      </div>
      <section className="section">
        <div className="section-heading">
          <h2>Engineering projects</h2>
          <Link className="text-link" href="/projects">
            View projects
          </Link>
        </div>
        <div className="project-pair">
          {projects.map((project, i) => {
            const Icon = i ? ScanText : ShieldCheck;
            return (
              <article key={project.slug} className="project-summary">
                <Icon size={24} />
                <div>
                  <h3>
                    <Link href={"/projects#" + project.slug}>{project.name}</Link>
                  </h3>
                  <p>{project.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="author-strip">
        <Monogram name={author?.name || site.author} />
        <div>
          <h2>About {author?.name || site.author}</h2>
          <p>{author?.bio || site.bio}</p>
        </div>
        <Link className="text-link" href="/about">
          Meet the author
        </Link>
      </section>
    </div>
  );
}
