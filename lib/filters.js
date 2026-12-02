export const PAGE_SIZE = 12;
const first = (value) =>
  typeof value === "string"
    ? value
    : Array.isArray(value) && typeof value[0] === "string"
      ? value[0]
      : "";
export function normalizeFilters(raw = {}) {
  const page = Number(first(raw.page));
  return {
    q: first(raw.q).trim().slice(0, 160),
    category: first(raw.category).trim().slice(0, 100),
    tag: first(raw.tag).trim().slice(0, 100),
    sort: first(raw.sort) === "oldest" ? "oldest" : "newest",
    page: Number.isSafeInteger(page) && page >= 1 ? Math.min(page, 10000) : 1,
  };
}

export function listingUrl(filters, base = "/blogs") {
  const params = new URLSearchParams();
  for (const key of ["q", "category", "tag", "sort", "page"]) {
    const value = filters[key];
    if (value && !(key === "page" && Number(value) === 1) && !(key === "sort" && value === "newest"))
      params.set(key, value);
  }
  return base + (params.size ? "?" + params : "");
}
