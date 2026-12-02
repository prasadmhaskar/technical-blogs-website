"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Copy, Link as LinkIcon, List, Share2 } from "lucide-react";

export function ReadingTools({ headings }) {
  const [active, setActive] = useState(headings[0]?.id);
  const progress = useRef(null);
  useEffect(() => {
    const body = document.getElementById("article-body");
    const targets = headings.map((item) => document.getElementById(item.id)).filter(Boolean);
    let frame = 0;
    let lastId;
    function update() {
      frame = 0;
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (90 - rect.top) / Math.max(1, rect.height - window.innerHeight + 110)),
      );
      if (progress.current) progress.current.style.transform = "scaleX(" + ratio + ")";
      let current = targets[0]?.id;
      for (const target of targets) {
        if (target.getBoundingClientRect().top > 130) break;
        current = target.id;
      }
      if (current !== lastId) {
        lastId = current;
        setActive(current);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    if (body) observer.observe(body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);
  const links = (
    <ol>
      {headings.map(({ id, level, text }) => (
        <li key={id} className={level === 3 ? "subheading" : undefined}>
          <a href={"#" + id} aria-current={active === id ? "location" : undefined}>
            {text}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <div className="reading-progress" aria-hidden ref={progress} />
      {headings.length > 0 && (
        <aside className="toc">
          <nav className="desktop-toc" aria-label="Table of contents">
            <h2>
              <List size={16} />
              On this page
            </h2>
            {links}
          </nav>
          <details className="mobile-toc">
            <summary>
              <List size={16} />
              On this page
              <ChevronDown size={15} />
            </summary>
            <nav aria-label="Table of contents">{links}</nav>
          </details>
        </aside>
      )}
    </>
  );
}

export function CopyButton({ text, label = "Copy code", iconOnly = false }) {
  const [status, setStatus] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Copy unavailable");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2200);
  }
  const Icon = status === "Copied" ? Check : label === "Copy link" ? LinkIcon : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      className={iconOnly ? "code-copy" : "button small"}
      aria-label={status || label}
    >
      <Icon size={15} />
      <span aria-live="polite">{status || (iconOnly ? "Copy" : label)}</span>
    </button>
  );
}

const subscribe = () => () => {};
export function ShareArticle({ url, title }) {
  const native = useSyncExternalStore(
    subscribe,
    () => Boolean(navigator.share),
    () => false,
  );
  const [error, setError] = useState(false);
  return (
    <div className="sharing">
      <h2>Share this article</h2>
      <div className="actions">
        <CopyButton text={url} label="Copy link" />
        <a
          className="button small"
          href={"https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Share on LinkedIn
        </a>
        {native && (
          <button
            type="button"
            className="button small"
            onClick={async () => {
              try {
                await navigator.share({ title, url });
              } catch (e) {
                if (e.name !== "AbortError") setError(true);
              }
            }}
          >
            <Share2 size={15} />
            Share
          </button>
        )}
      </div>
      {error && <p role="status">Sharing is unavailable. You can copy the link instead.</p>}
    </div>
  );
}
