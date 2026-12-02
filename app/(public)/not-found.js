import Link from "next/link";
export default function NotFound() {
  return (
    <div className="shell content-page state-page">
      <div className="kicker">404</div>
      <h1>Page not found</h1>
      <p>The article or topic may have moved or is no longer published.</p>
      <Link className="button primary" href="/blogs">
        Browse all articles
      </Link>
    </div>
  );
}
