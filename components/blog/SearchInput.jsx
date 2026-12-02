"use client";
import { useEffect, useRef } from "react";

export function SearchInput({ value }) {
  const input = useRef(null);
  useEffect(() => {
    if (window.location.hash !== "#article-search") return;
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <input
      ref={input}
      id="article-search"
      type="search"
      name="q"
      defaultValue={value}
      maxLength={160}
      placeholder="Search the archive…"
    />
  );
}
