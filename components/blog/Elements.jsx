import Link from "next/link";
import Image from "next/image";
import { BookOpen, Clock3 } from "lucide-react";
import { formatDate, readingMinutes } from "@/lib/reading";
import { articlePath } from "@/lib/urls";
import { imageUrl } from "@/sanity/lib/image";

export function DateAndTime({ article }) {
  return (
    <div className="article-meta">
      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      <span aria-hidden>·</span>
      <span>
        <Clock3 size={13} aria-hidden />
        {readingMinutes(article.proseChars, article.codeLines)} min read
      </span>
    </div>
  );
}

export function Category({ category }) {
  return category?.slug ? (
    <Link className="category-label" href={"/categories/" + encodeURIComponent(category.slug)}>
      {category.name}
    </Link>
  ) : null;
}

export function Tags({ tags, limit }) {
  const items = (tags || []).filter((tag) => tag?.slug).slice(0, limit);
  if (!items.length) return null;
  return (
    <div className="tags">
      {items.map((tag) => (
        <Link key={tag.slug} href={"/tags/" + encodeURIComponent(tag.slug)}>
          {tag.name}
        </Link>
      ))}
    </div>
  );
}

export function Cover({
  article,
  sizes = "(max-width: 600px) 95vw, (max-width: 760px) 47vw, 33vw",
  sourceWidth = 1280,
  eager = false,
}) {
  const url = imageUrl(article.coverImage, sourceWidth);
  return (
    url && (
      <div className="cover">
        <Image
          src={url}
          fill
          sizes={sizes}
          alt={article.coverImageAlt || ""}
          loading={eager ? "eager" : "lazy"}
        />
      </div>
    )
  );
}

export function ArticleCard({ article, sizes }) {
  const href = articlePath(article.slug);
  return (
    <article className="article-card">
      {imageUrl(article.coverImage) && (
        <Link href={href} tabIndex={-1} aria-hidden="true" className="cover-link">
          <Cover article={article} sizes={sizes} />
        </Link>
      )}
      <div className="card-copy">
        <Category category={article.category} />
        <h3>
          <Link href={href}>{article.title}</Link>
        </h3>
        <p>{article.description}</p>
        <Tags tags={article.tags} limit={3} />
        <DateAndTime article={article} />
      </div>
    </article>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="empty-state">
      <BookOpen size={26} aria-hidden />
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map(([name, href]) => (
          <li key={name}>
            {href ? <Link href={href}>{name}</Link> : <span aria-current="page">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
