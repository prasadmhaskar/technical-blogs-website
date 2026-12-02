import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { ArticleCard, Breadcrumbs, EmptyState } from "./Elements";
import { getCategories, getListing, getTags } from "@/sanity/lib/content";
import { listingUrl } from "@/lib/filters";
import { SearchInput } from "./SearchInput";

function SelectField({ label, name, value, children }) {
  return (
    <label className="select-field">
      <span id={name + "-label"}>{label}</span>
      <span className="select-wrap">
        <select name={name} aria-labelledby={name + "-label"} defaultValue={value}>
          {children}
        </select>
        <ChevronDown size={14} />
      </span>
    </label>
  );
}

function Pagination({ result, href }) {
  if (result.pages <= 1 && result.page <= 1) return null;
  const pages = [...new Set([1, result.page - 1, result.page, result.page + 1, result.pages])]
    .filter((n) => n >= 1 && n <= result.pages)
    .sort((a, b) => a - b);
  return (
    <nav aria-label="Article pages" className="pagination">
      {result.page > 1 && (
        <Link
          href={href(Math.max(1, Math.min(result.pages, result.page - 1)))}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </Link>
      )}
      {pages.map((p, i) => (
        <span key={p}>
          {i > 0 && p - pages[i - 1] > 1 && <span className="page-gap">…</span>}
          <Link
            href={href(p)}
            aria-label={"Page " + p}
            aria-current={result.page === p ? "page" : undefined}
          >
            {p}
          </Link>
        </span>
      ))}
      {result.page < result.pages && (
        <Link href={href(result.page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </Link>
      )}
    </nav>
  );
}

export async function Listing({ filters, taxonomy, kind }) {
  const [result, categories, tags] = await Promise.all([
    getListing(filters),
    getCategories(),
    getTags(),
  ]);
  const path = taxonomy
    ? "/" + (kind === "category" ? "categories" : "tags") + "/" + encodeURIComponent(taxonomy.slug)
    : "/blogs";
  const params = { ...filters };
  if (taxonomy) delete params[kind];
  const filtered = Boolean(params.q || params.category || params.tag || params.sort === "oldest");
  const title = taxonomy?.name || "Articles";
  const invalid =
    (filters.category && !categories.some((item) => item.slug === filters.category)) ||
    (filters.tag && !tags.some((item) => item.slug === filters.tag));
  return (
    <div className="shell content-page">
      <Breadcrumbs
        items={
          taxonomy ? [["Home", "/"], ["Articles", "/blogs"], [title]] : [["Home", "/"], ["Articles"]]
        }
      />
      <header className="page-heading">
        <h1>{title}</h1>
        <p>
          {taxonomy?.description ||
            (taxonomy
              ? "Articles filed under " + title + "."
              : "Explore implementation notes, architecture decisions, and practical guides from the archive.")}
        </p>
      </header>
      <form
        className="filter-form"
        method="get"
        action={path}
        key={listingUrl(params, path)}
        role="search"
        aria-label="Find articles"
      >
        <label className="search-field">
          <span>Search articles</span>
          <span className="search-input">
            <Search size={17} />
            <SearchInput value={filters.q} />
          </span>
        </label>
        {kind !== "category" && (
          <SelectField name="category" label="Category" value={filters.category}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </SelectField>
        )}
        {kind !== "tag" && (
          <SelectField name="tag" label="Tag" value={filters.tag}>
            <option value="">All tags</option>
            {tags.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </SelectField>
        )}
        <SelectField name="sort" label="Sort by" value={filters.sort}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </SelectField>
        <button className="button primary" type="submit">
          Apply filters
        </button>
      </form>
      <div className="results-heading">
        <h2>
          {result.total} {result.total === 1 ? "article" : "articles"}
        </h2>
        {filtered && (
          <Link className="text-link" href={path}>
            Clear filters
          </Link>
        )}
      </div>
      {result.items.length ? (
        <div className="card-grid archive-grid">
          {result.items.map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            invalid
              ? "This topic is unavailable"
              : result.total
                ? "This page is outside the archive"
                : filtered
                  ? "No matching articles"
                  : "No published articles yet"
          }
        >
          {result.total ? (
            <Link href={listingUrl({ ...params, page: 1 }, path)}>Return to the first page</Link>
          ) : filtered || taxonomy ? (
            <>
              Try another search or <Link href="/blogs">browse all articles</Link>.
            </>
          ) : (
            "The first published note will appear here."
          )}
        </EmptyState>
      )}
      <Pagination result={result} href={(page) => listingUrl({ ...params, page }, path)} />
    </div>
  );
}
