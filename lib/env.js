import { site } from "../config/site.js";
import { safeUrl } from "./urls.js";

export const defaultApiVersion = "2025-02-19";

export function readEnvironment(env = process.env) {
  const mode = env.CONTENT_MODE || "sanity";
  const production = env.NODE_ENV === "production";
  const source =
    env.NEXT_PUBLIC_SITE_URL || (production ? site.productionUrl : "http://localhost:3000");
  const url = safeUrl(source);
  if (!url || new URL(url).origin + "/" !== url) {
    throw new Error("Set NEXT_PUBLIC_SITE_URL to the website origin, without a path or query.");
  }
  const { origin, hostname, protocol } = new URL(url);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  if (!["fixtures", "sanity"].includes(mode))
    throw new Error("CONTENT_MODE must be sanity or fixtures.");
  if (
    mode === "fixtures" &&
    (env.VERCEL || !local || (production && env.ALLOW_FIXTURE_BUILD !== "1"))
  ) {
    throw new Error(
      "Fixture mode requires a local origin and explicit ALLOW_FIXTURE_BUILD=1 for production-mode tests. Vercel requires Sanity.",
    );
  }
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const apiVersion = env.NEXT_PUBLIC_SANITY_API_VERSION || defaultApiVersion;
  if (mode === "sanity") {
    if (!/^[a-z0-9-]+$/.test(projectId))
      throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID or explicitly enable local fixtures.");
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset))
      throw new Error("Invalid NEXT_PUBLIC_SANITY_DATASET.");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(apiVersion) ||
      !Number.isFinite(Date.parse(apiVersion)) ||
      new Date(apiVersion).toISOString().slice(0, 10) !== apiVersion
    ) {
      throw new Error("NEXT_PUBLIC_SANITY_API_VERSION must be a fixed ISO date.");
    }
    if (production && (local || protocol !== "https:"))
      throw new Error("Set the canonical HTTPS production origin in NEXT_PUBLIC_SITE_URL.");
  }
  return {
    mode,
    projectId,
    dataset,
    apiVersion,
    origin,
    indexable: mode === "sanity" && !local && env.VERCEL_ENV !== "preview",
  };
}
