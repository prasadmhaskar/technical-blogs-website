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
