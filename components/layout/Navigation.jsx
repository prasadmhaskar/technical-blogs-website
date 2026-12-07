"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { Brand } from "./Identity";

const nav = [
  ["Home", "/"],
  ["Articles", "/blogs"],
  ["Projects", "/projects"],
  ["About", "/about"],
];

function syncThemeSwitch(input) {
  if (input) input.checked = document.documentElement.dataset.theme === "light";
}

function ThemeControl() {
  function toggle(event) {
    const mode = event.currentTarget.checked ? "light" : "dark";
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem("en-theme", mode);
    } catch {}
  }
  return (
    <div className="theme-control">
      <label className="theme-switch">
        <input type="checkbox" role="switch" aria-label="Light theme" ref={syncThemeSwitch} onChange={toggle} />
        <span className="theme-track" aria-hidden="true">
          <span className="theme-thumb">
            <Moon className="moon-icon" size={12} />
            <Sun className="sun-icon" size={12} />
          </span>
        </span>
      </label>
    </div>
  );
}

export function Navigation() {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  useEffect(() => {
    function keys(event) {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.target.closest?.("input,select,textarea,[contenteditable=true]")
      )
        return;
      event.preventDefault();
      if (document.getElementById("article-search")) document.getElementById("article-search").focus();
      else router.push("/blogs#article-search");
    }
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [open, router]);
  const links = nav.map(([label, href]) => {
    const active =
      href === "/"
        ? path === "/"
        : path.startsWith(href) || (href === "/blogs" && /^\/(categories|tags)\//.test(path));
    return (
      <Link
        href={href}
        key={href}
        aria-current={active ? "page" : undefined}
        onClick={() => setOpen(false)}
      >
        {label}
      </Link>
    );
  });
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Brand />
        <div className="nav-center">
          <nav className="desktop-nav" aria-label="Main navigation">
            {links}
          </nav>
          <Link
            href="/blogs#article-search"
            className="search-shortcut"
            aria-label="Search articles"
            aria-keyshortcuts="/"
            onClick={() => setOpen(false)}
          >
            <Search size={16} />
            <span>Search</span>
          </Link>
        </div>
        <div className="nav-tools">
          <ThemeControl />
          <button
            type="button"
            ref={menuButton}
            className="icon-button mobile-trigger"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label="Mobile navigation" className="mobile-nav" hidden={!open}>
        {links}
      </nav>
    </header>
  );
}
