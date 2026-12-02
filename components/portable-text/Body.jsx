import Image from "next/image";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { imageUrl } from "@/sanity/lib/image";
import { articlePath, safeUrl } from "@/lib/urls";

function TechnicalImage({ value }) {
  const src = imageUrl(value, 1400);
  if (!src) return null;
  // Sanity asset references contain the original pixel dimensions.
  const dimensions = /-(\d+)x(\d+)-[a-z]+$/i.exec(value.asset?._ref || "");
  return (
    <figure className="technical-image">
      <Image
        src={src}
        width={Number(dimensions?.[1]) || 1280}
        height={Number(dimensions?.[2]) || 720}
        sizes="(max-width: 800px) 92vw, 740px"
        alt={value.alt || ""}
      />
      {value.caption && <figcaption>{value.caption}</figcaption>}
    </figure>
  );
}

function Table({ value }) {
  const columns = value.columns || [];
  if (!columns.length) return null;
  return (
    <div
      className="table-scroll"
      role="region"
      aria-label={value.caption || "Article table"}
      tabIndex={0}
    >
      <table>
        {value.caption && <caption>{value.caption}</caption>}
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(value.rows || []).map((row, i) => (
            <tr key={row._key || i}>
              {columns.map((_, j) => (
                <td key={j}>{row.cells?.[j] || ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Callout({ value }) {
  const tones = {
    info: [Info, "Information"],
    tip: [Lightbulb, "Tip"],
    warning: [TriangleAlert, "Warning"],
  };
  const [Icon, label] = Object.hasOwn(tones, value.tone) ? tones[value.tone] : tones.info;
  return (
    <aside className={"callout " + (value.tone || "info")} aria-label={label}>
      <Icon size={20} />
      <div>
        <strong>{value.title || label}</strong>
        <p>{value.text}</p>
      </div>
    </aside>
  );
}

const types = {
  code: CodeBlock,
  technicalImage: TechnicalImage,
  articleTable: Table,
  callout: Callout,
  separator: () => <hr />,
};
const marks = {
  underline: ({ children }) => <u>{children}</u>,
  "strike-through": ({ children }) => <s>{children}</s>,
  link: ({ value, children }) => {
    const url = safeUrl(value.href, { relative: true });
    return url ? <a href={url}>{children}</a> : <>{children}</>;
  },
  internalLink: ({ value, children }) =>
    value.slug ? <Link href={articlePath(value.slug)}>{children}</Link> : <>{children}</>,
};

export function ArticleBody({ body, headings }) {
  const ids = new Map(headings.map((h) => [h.key, h.id]));
  function heading(Tag) {
    return function Heading({ value, children }) {
      return <Tag id={ids.get(value._key)}>{children}</Tag>;
    };
  }
  const block = { h2: heading("h2"), h3: heading("h3"), h4: heading("h4") };
  return (
    <div id="article-body" className="prose">
      <PortableText value={body || []} components={{ types, marks, block }} />
    </div>
  );
}
