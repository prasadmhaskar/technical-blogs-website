import "server-only";
import { createClient } from "next-sanity";
import { readEnvironment } from "@/lib/env";

export const CONTENT_TAG = "engineering-publication";

export function publicClient() {
  const { projectId, dataset, apiVersion } = readEnvironment();
  return createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" });
}

export function previewClient() {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token || readEnvironment().mode !== "sanity") return null;
  return publicClient().withConfig({ token, useCdn: false, perspective: "drafts" });
}
