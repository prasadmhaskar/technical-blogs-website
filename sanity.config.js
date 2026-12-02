"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { codeInput } from "@sanity/code-input";
import { structure, documentNode } from "./sanity/desk";
import { richObjects } from "./sanity/schemas/objects";
import { documents } from "./sanity/schemas/documents";
import { site } from "./config/site";

export default defineConfig({
  // Keep the existing workspace ID for Studio links and integrations.
  name: "engineering-notes",
  title: site.name + " Studio",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  plugins: [structureTool({ structure, defaultDocumentNode: documentNode }), codeInput()],
  schema: { types: [...richObjects, ...documents] },
});
