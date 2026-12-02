export function readingMinutes(proseChars = 0, codeLines = 0) {
  // About 200 words (1,100 characters) or 14 lines of code per minute.
  return Math.max(1, Math.ceil((Number(proseChars) || 0) / 1100 + (Number(codeLines) || 0) / 14));
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) ? dateFormatter.format(date) : "";
}

export function textOf(block) {
  return (block?.children || []).map((span) => span.text || "").join("");
}

export function articleHeadings(body = []) {
  const used = new Set();
  return body
    .filter((block) => block._type === "block" && ["h2", "h3", "h4"].includes(block.style))
    .map((block) => {
      const text = textOf(block);
      const base =
        text
          .normalize("NFKD")
          .toLowerCase()
          .replace(/\p{M}/gu, "")
          .replace(/[^\p{L}\p{N}]+/gu, "-")
          .replace(/^-|-$/g, "") || "section";
      let id = base;
      for (let suffix = 2; used.has(id); suffix++) id = base + "-" + suffix;
      used.add(id);
      return { key: block._key, level: Number(block.style[1]), text, id };
    });
}
