import { defineType } from "sanity";
import { body } from "./objects";
import { PublishedSlug } from "./PublishedSlug";

const required = (rule) => rule.required();
function slug(source) {
  return {
    name: "slug",
    title: "URL slug",
    type: "slug",
    options: { source, maxLength: 96 },
    description: "Generate from the title or name. Use lowercase words separated by hyphens.",
    validation: (rule) =>
      rule
        .required()
        .custom(
          (value) =>
            !value?.current ||
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current) ||
            "Use lowercase letters, numbers and single hyphens.",
        ),
  };
}
function link(name, title) {
  return { name, title, type: "url", validation: (rule) => rule.uri({ scheme: ["https", "http"] }) };
}
const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  groups: [
    { name: "writing", title: "Writing", default: true },
    { name: "publishing", title: "Publishing" },
    { name: "search", title: "Search & sharing" },
  ],
  fields: [
    { name: "title", type: "string", group: "writing", validation: (rule) => rule.required().max(180) },
    { ...slug("title"), group: "writing", components: { input: PublishedSlug } },
    {
      name: "description",
      title: "Short description",
      type: "text",
      rows: 3,
      group: "writing",
      validation: (rule) => rule.required().max(400),
    },
    body,
    {
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      group: "writing",
    },
    {
      name: "coverImageAlt",
      title: "Cover alternative text",
      type: "string",
      group: "writing",
      validation: (rule) =>
        rule.custom(
          (value, context) =>
            !context.document?.coverImage?.asset ||
            Boolean(value?.trim()) ||
            "Describe the cover image.",
        ),
    },
    ...["author", "category"].map((name) => ({
      name,
      type: "reference",
      to: [{ type: name }],
      group: "publishing",
      validation: required,
    })),
    {
      name: "tags",
      type: "array",
      of: [{ type: "reference", to: [{ type: "tag" }] }],
      group: "publishing",
      validation: (rule) => rule.unique(),
    },
    {
      name: "publishedAt",
      title: "Publication date",
      type: "datetime",
      group: "publishing",
      initialValue: () => new Date().toISOString(),
      validation: required,
      description:
        "Publish the document to make it eligible. A future date becomes visible after that time and a cache refresh.",
    },
    {
      name: "lastContentUpdatedAt",
      title: "Editorial update date",
      type: "datetime",
      group: "publishing",
      description: "Set when a substantive revision should be visible to readers.",
    },
    {
      name: "featured",
      title: "Featured on the homepage",
      type: "boolean",
      initialValue: false,
      group: "publishing",
    },
    { ...link("githubUrl", "Related GitHub source URL"), group: "publishing" },
    { ...link("linkedinUrl", "Related LinkedIn post URL"), group: "publishing" },
    {
      name: "seoTitle",
      title: "Search title override",
      type: "string",
      group: "search",
      validation: (rule) => rule.max(75).warning(),
    },
    {
      name: "seoDescription",
      title: "Search description override",
      type: "text",
      rows: 2,
      group: "search",
      validation: (rule) => rule.max(170).warning(),
    },
    {
      name: "ogImage",
      title: "Custom social preview image",
      type: "image",
      options: { hotspot: true },
      group: "search",
      description: "A wide 1200 × 630 image works well when sharing.",
    },
  ],
  orderings: [
    {
      title: "Newest publication date",
      name: "newest",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: { select: { title: "title", subtitle: "category.name", media: "coverImage" } },
});
function taxonomy(name) {
  return defineType({
    name,
    title: name === "tag" ? "Tag" : "Category",
    type: "document",
    fields: [
      { name: "name", type: "string", validation: required },
      slug("name"),
      { name: "description", type: "text", rows: 3 },
      ...(name === "category"
        ? [
            {
              name: "icon",
              title: "Optional icon identifier",
              type: "string",
              description: "network, database, code, or cpu.",
            },
            {
              name: "order",
              title: "Display order",
              type: "number",
              validation: (rule) => rule.integer().min(0),
            },
          ]
        : []),
    ],
    preview: { select: { title: "name", subtitle: "description" } },
  });
}
const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    { name: "name", type: "string", validation: required },
    slug("name"),
    { name: "bio", title: "Short biography", type: "text", rows: 3, validation: required },
    { name: "extendedBio", title: "Extended biography", type: "text" },
    { name: "image", title: "Profile image", type: "image", options: { hotspot: true } },
    link("githubUrl", "GitHub URL"),
    link("linkedinUrl", "LinkedIn URL"),
    link("websiteUrl", "Website URL"),
    {
      name: "email",
      title: "Public contact email",
      type: "string",
      description: "Published publicly. Leave blank to omit.",
      validation: (rule) => rule.email(),
    },
  ],
  preview: { select: { title: "name", media: "image" } },
});
export const documents = [article, taxonomy("category"), taxonomy("tag"), author];
