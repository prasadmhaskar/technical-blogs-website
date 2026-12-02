import Link from "next/link";
import { Layers3 } from "lucide-react";
import { site } from "@/config/site";

export function Monogram({ name = site.author, size = "" }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span className={"monogram " + size} aria-hidden>
      {initials}
    </span>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label={site.name + " home"}>
      <span className="brand-mark">
        <Layers3 size={23} strokeWidth={1.9} aria-hidden />
      </span>
      <span>{site.name}</span>
    </Link>
  );
}

export function SocialIcon({ name, size = 18 }) {
  if (name === "LinkedIn")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20.45 2H3.55C2.7 2 2 2.7 2 3.55v16.9c0 .86.7 1.55 1.55 1.55h16.9c.86 0 1.55-.69 1.55-1.55V3.55c0-.85-.69-1.55-1.55-1.55ZM8 18.8H5V9h3v9.8ZM6.5 7.7a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5Zm12.3 11.1h-3v-5.1c0-1.3-.1-2.4-1.6-2.4-1.6 0-1.9 1.2-1.9 2.4v5.1h-3V9h2.9v1.3c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 1.9 3.7 4.4v5.7Z" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.62c.55.1.76-.23.76-.53v-2.07c-3.09.67-3.74-1.31-3.74-1.31-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.69 2.6 1.2 3.24.92.1-.72.39-1.2.71-1.48-2.47-.28-5.06-1.23-5.06-5.49 0-1.21.43-2.2 1.14-2.98-.11-.28-.49-1.41.11-2.94 0 0 .93-.3 3.05 1.14a10.56 10.56 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.66.11 2.94.71.78 1.14 1.77 1.14 2.98 0 4.27-2.6 5.2-5.08 5.48.4.35.75 1.02.75 2.06v3.05c0 .3.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}
