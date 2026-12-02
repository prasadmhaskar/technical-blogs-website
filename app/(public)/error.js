"use client";
import Link from "next/link";
export default function ErrorPage({ reset }) {
  return (
    <div className="shell content-page state-page" role="alert">
      <h1>We couldn’t load this page</h1>
      <p>The publication may be temporarily unavailable.</p>
      <div className="actions">
        <button type="button" className="button primary" onClick={reset}>
          Try again
        </button>
        <Link className="button" href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
