import { defineField, defineType } from "sanity";
import { languages } from "../../lib/languages.js";

const required = (rule) => rule.required();
export const richObjects = [
  defineType({
    name: "technicalImage",
    title: "Image or architecture diagram",
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alternative text",
        type: "string",
        description: "Describe the information the reader should take from the figure.",
        validation: required,
      }),
      defineField({ name: "caption", title: "Caption", type: "string" }),
    ],
  }),
  defineType({
    name: "articleTable",
    title: "Table",
    type: "object",
    fields: [
      { name: "caption", title: "Table caption", type: "string", validation: required },
      {
        name: "columns",
        title: "Column headings",
        type: "array",
        of: [{ type: "string" }],
        validation: (rule) => rule.required().min(1),
      },
      {
        name: "rows",
        type: "array",
        of: [
          {
            type: "object",
            name: "tableRow",
            fields: [{ name: "cells", type: "array", of: [{ type: "string" }], validation: required }],
            preview: {
              select: { cells: "cells" },
              prepare: ({ cells }) => ({ title: cells?.join(" · ") || "Row" }),
            },
          },
        ],
        validation: (rule) => rule.required().min(1),
      },
    ],
    validation: (rule) =>
      rule.custom(
        (table) =>
          !table ||
          table.rows?.every((r) => r.cells?.length === table.columns?.length) ||
          "Give each row one cell per column heading.",
      ),
    preview: { select: { title: "caption" } },
  }),
  defineType({
    name: "callout",
    title: "Callout",
    type: "object",
    fields: [
      {
        name: "tone",
        type: "string",
        initialValue: "info",
        options: {
          list: [
            { title: "Info", value: "info" },
            { title: "Warning", value: "warning" },
            { title: "Tip", value: "tip" },
          ],
        },
        validation: required,
      },
      { name: "title", type: "string", description: "Optional short heading." },
      { name: "text", title: "Message", type: "text", rows: 3, validation: required },
    ],
    preview: {
      select: { title: "title", subtitle: "text", tone: "tone" },
      prepare: ({ title, tone, subtitle }) => ({ title: title || tone || "Callout", subtitle }),
    },
  }),
  defineType({
    name: "separator",
    title: "Horizontal separator",
    type: "object",
    fields: [{ name: "style", type: "string", readOnly: true, initialValue: "line" }],
    preview: { prepare: () => ({ title: "Horizontal separator" }) },
  }),
];

export const body = defineField({
  name: "body",
  title: "Article content",
  type: "array",
  group: "writing",
  validation: (rule) => rule.required().min(1),
  of: [
    {
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        ...[2, 3, 4].map((n) => ({ title: "Heading " + n, value: "h" + n })),
        { title: "Blockquote", value: "blockquote" },
      ],
      lists: [
        { title: "Bulleted", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Underline", value: "underline" },
          { title: "Strikethrough", value: "strike-through" },
          { title: "Inline code", value: "code" },
        ],
        annotations: [
          {
            name: "link",
            title: "External link",
            type: "object",
            fields: [
              {
                name: "href",
                title: "URL",
                type: "url",
                validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
              },
            ],
          },
          {
            name: "internalLink",
            title: "Link to article",
            type: "object",
            fields: [
              { name: "reference", type: "reference", to: [{ type: "article" }], validation: required },
            ],
          },
        ],
      },
    },
    {
      type: "code",
      title: "Code block",
      options: {
        language: "java",
        withFilename: true,
        languageAlternatives: Object.entries(languages).map(([value, title]) => ({ value, title })),
      },
      validation: (rule) =>
        rule.custom((value) => Boolean(value?.code?.trim()) || "Enter code or remove the empty block."),
    },
    ...richObjects.map((object) => ({ type: object.name })),
  ],
});
