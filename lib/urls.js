const unsafeCharacters = /[\u0000-\u0020\u007f\\]/;

export function safeUrl(value, { relative = false } = {}) {
  if (typeof value !== "string" || !value || unsafeCharacters.test(value)) return null;
  if (relative && value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function articlePath(slug) {
  return "/blogs/" + encodeURIComponent(slug);
}

export function safeEmail(value) {
  return typeof value === "string" && /^[^\s@?&<>]+@[^\s@?&<>]+\.[^\s@?&<>]+$/.test(value)
    ? value
    : null;
}
