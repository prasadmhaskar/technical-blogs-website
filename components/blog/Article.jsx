import Link from "next/link";
import { site } from "@/config/site";
import { Monogram } from "@/components/layout/Identity";
import { articleHeadings, formatDate } from "@/lib/reading";
import { readEnvironment } from "@/lib/env";
import { publicationTitle } from "@/lib/metadata";
import { articlePath, safeUrl } from "@/lib/urls";
import { personLd, StructuredData } from "@/lib/seo";
import { imageUrl } from "@/sanity/lib/image";
import { ArticleBody } from "@/components/portable-text/Body";
import { ReadingTools, ShareArticle } from "./ReadingTools";
import { ArticleCard, Breadcrumbs, Category, Cover, DateAndTime, Tags } from "./Elements";

export function Article({ article, connections, preview = false }) {
  const origin = readEnvironment().origin;
  const url = new URL(articlePath(article.slug), origin).href;
  const headings = articleHeadings(article.body || []);
  const author = article.author?.name || site.author;
  const socialImage =
    imageUrl(article.ogImage, 1200) || imageUrl(article.coverImage, 1200) || "/publication-image";
  const crumbs = [["Home", "/"], ["Articles", "/blogs"], [article.title]];
  return (
    <div className="shell article-page">
      {preview && (
        <form className="preview-notice" action="/api/draft-mode/disable" method="post">
          <strong>Editorial preview</strong>
          <button className="button small">Exit preview</button>
        </form>
      )}
      <Breadcrumbs items={crumbs} />
      <article>
        <header className="article-heading">
          <Category category={article.category} />
          <h1>{article.title}</h1>
          <p className="dek">{article.description}</p>
          <div className="article-byline">
            <Link href="/about" className="author-link">
              <Monogram name={author} size="tiny" />
              {author}
            </Link>
            <DateAndTime article={article} />
          </div>
          {article.lastContentUpdatedAt && (
            <p className="updated">
              Updated{" "}
              <time dateTime={article.lastContentUpdatedAt}>
                {formatDate(article.lastContentUpdatedAt)}
              </time>
            </p>
          )}
          <Tags tags={article.tags} />
        </header>
        <div className="article-cover">
          <Cover article={article} eager sizes="(max-width: 800px) 94vw, 1080px" />
        </div>
        <div className="reading-layout">
          <ReadingTools headings={headings.filter((h) => h.level <= 3)} />
          <ArticleBody body={article.body} headings={headings} />
        </div>
      </article>
      {!preview && (
        <>
          <div className="reading-footer">
            <ShareArticle url={url} title={publicationTitle(article.title)} />
            <div className="article-author">
              <Monogram name={author} />
              <div>
                <h2>
                  <Link href="/about">{author}</Link>
                </h2>
                <p>{article.author?.bio || site.bio}</p>
              </div>
            </div>
            <div className="article-links">
              {safeUrl(article.githubUrl) && (
                <a href={safeUrl(article.githubUrl)}>Source code on GitHub</a>
              )}
              {safeUrl(article.linkedinUrl) && (
                <a href={safeUrl(article.linkedinUrl)}>Discuss on LinkedIn</a>
              )}
              <Link href="/blogs">Back to all articles</Link>
            </div>
            <nav className="neighbors" aria-label="Adjacent articles">
              {["previous", "next"].map(
                (direction) =>
                  connections?.[direction] && (
                    <Link key={direction} href={articlePath(connections[direction].slug)}>
                      <span>{direction} article</span>
                      {connections[direction].title}
                    </Link>
                  ),
              )}
            </nav>
          </div>
          {connections?.related?.length > 0 && (
            <section className="section">
              <div className="section-heading">
                <h2>Related articles</h2>
              </div>
              <div className="card-grid">
                {connections.related.map((item) => (
                  <ArticleCard key={item._id} article={item} />
                ))}
              </div>
            </section>
          )}
          <StructuredData
            data={{
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "BlogPosting",
                  "@id": url + "#article",
                  mainEntityOfPage: url,
                  url,
                  headline: article.title,
                  description: article.description,
                  datePublished: article.publishedAt,
                  dateModified:
                    article.lastContentUpdatedAt || article._updatedAt || article.publishedAt,
                  image: new URL(socialImage, origin).href,
                  author: personLd(article.author),
                  publisher: { "@type": "Organization", name: site.name, url: origin },
                },
                {
                  "@type": "BreadcrumbList",
                  itemListElement: crumbs.map(([name, path], i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    name,
                    item: path ? new URL(path, origin).href : url,
                  })),
                },
              ],
            }}
          />
        </>
      )}
    </div>
  );
}
