import Link from "next/link";
import { BookOpen, Braces, CircuitBoard, Database, Layers3, Network } from "lucide-react";
import { getCategories, getHomeArticles } from "@/sanity/lib/content";
import { ArticleCard, Category, DateAndTime, EmptyState } from "@/components/blog/Elements";
import { site } from "@/config/site";
import { articlePath } from "@/lib/urls";
import ArchitectureIllustration from "./ArchitectureIllustration";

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
  const [{ featured, latest }, categories] = await Promise.all([
    getHomeArticles(),
    getCategories(),
  ]);
  const [lead, ...supporting] = featured;
  const topics = categories.filter((category) => category.count > 0);
  return (
    <div className="shell">
      <section className="hero">
        <div className="hero-copy">
          {/*<p className="hero-kicker">BACKEND ENGINEERING  DISTRIBUTED SYSTEMS / AI</p>*/}
          <h1>
            Engineering, <em>Explained.</em>
          </h1>
          <p className="hero-description">{site.heroDescription}</p>
          <div className="actions">
            <Link href="/blogs" className="button primary">
              <BookOpen size={16} />
              Explore Articles
            </Link>
          </div>
        </div>
        <ArchitectureIllustration />
      </section>
      <section className="section featured-section" aria-labelledby="featured-heading">
        <div className="section-heading">
          <h2 id="featured-heading">Featured Articles</h2>
          <Link className="text-link" href="/blogs">
            View all articles
          </Link>
        </div>
        {lead ? (
          <div className="featured-grid">
            <ArticleCard
              article={lead}
              sizes="(max-width: 600px) 94vw, (max-width: 900px) 42vw, (max-width: 1280px) 53vw, 640px"
            />
            {supporting.length > 0 && (
              <div className="featured-support">
                {supporting.map((article) => (
                  <ArticleCard
                    key={article._id}
                    article={article}
                    sizes={
                      supporting.length === 1
                        ? "(max-width: 900px) 32vw, (max-width: 1280px) 41vw, 510px"
                        : "(max-width: 600px) 25vw, 150px"
                    }
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <EmptyState title="The first article is on its way">
            Published articles will appear here. In the meantime, explore the{" "}
            <Link href="/projects">projects</Link>.
          </EmptyState>
        )}
      </section>
      {(latest.length > 0 || topics.length > 0) && (
        <div className="split-section section">
          {latest.length > 0 && (
            <section aria-labelledby="latest-heading">
              <div className="section-heading">
                <h2 id="latest-heading">Latest Articles</h2>
                <Link className="text-link" href="/blogs">
                  Browse archive
                </Link>
              </div>
              {latest.map((article) => (
                <article className="note-row" key={article._id}>
                  <Category category={article.category} />
                  <h3>
                    <Link href={articlePath(article.slug)}>{article.title}</Link>
                  </h3>
                  <DateAndTime article={article} />
                </article>
              ))}
            </section>
          )}
          {topics.length > 0 && (
            <aside className="topic-box">
              <h2>Browse by Topic</h2>
              <ul>
                {topics.map((category) => {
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
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
