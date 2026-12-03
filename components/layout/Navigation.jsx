"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import { Brand, SocialIcon } from "./Identity";

const nav = [
  ["Home", "/"],
  ["Articles", "/blogs"],
  ["Projects", "/projects"],
  ["About", "/about"],
];
const modes = [
  ["System", Monitor],
  ["Light", Sun],
  ["Dark", Moon],
];

function ThemeControl() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("system");
  const group = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!group.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function select(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem("en-theme", mode);
    } catch {}
    setValue(mode);
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div className="theme-control" ref={group}>
      <button
        type="button"
        ref={trigger}
        className="icon-button"
        aria-label="Choose color theme"
        aria-expanded={open}
        onClick={() => {
          setValue(document.documentElement.dataset.theme || "system");
          setOpen(!open);
        }}
      >
        <Sun className="sun-icon" size={19} />
        <Moon className="moon-icon" size={18} />
      </button>
      {open && (
        <div className="theme-menu" role="group" aria-label="Color theme">
          {modes.map(([label, Icon]) => (
            <button
              type="button"
              key={label}
              aria-pressed={value === label.toLowerCase()}
              onClick={() => select(label.toLowerCase())}
            >
              <Icon size={16} />
              {label}
              {value === label.toLowerCase() && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Navigation({ socials }) {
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
        <nav className="desktop-nav" aria-label="Main navigation">
          {links}
        </nav>
        <div className="nav-tools">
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
          <div className="social-tools">
            {socials.map(([name, url]) => (
              <a
                className="icon-button"
                key={name}
                href={url}
                aria-label={name + " profile"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon name={name} />
              </a>
            ))}
          </div>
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
        {socials.map(([name, url]) => (
          <a href={url} key={name} target="_blank" rel="noopener noreferrer">
            {name}
          </a>
        ))}
      </nav>
    </header>
  );
}
