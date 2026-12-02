import "server-only";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { CopyButton } from "@/components/blog/ReadingTools";
import { languages } from "@/lib/languages";

let highlighter;
function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    langs: [
      import("shiki/langs/java.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/shellscript.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/xml.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/dockerfile.mjs"),
      import("shiki/langs/http.mjs"),
    ],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

export async function CodeBlock({ value }) {
  const code = value.code || "";
  const language = Object.hasOwn(languages, value.language) ? value.language : "text";
  const lang = ["bash", "shell"].includes(language) ? "shellscript" : language;
  let lines;
  if (lang !== "text") {
    const shiki = await getHighlighter();
    lines = shiki.codeToTokensWithThemes(code, {
      lang,
      themes: { light: "github-light", dark: "github-dark" },
    });
  }
  return (
    <figure className="code-block">
      <figcaption>
        <span>
          <strong>{languages[language]}</strong>
          {value.filename && <span className="filename">{value.filename}</span>}
        </span>
        <CopyButton text={code} iconOnly />
      </figcaption>
      <pre tabIndex={0} aria-label={languages[language] + " code"}>
        <code>
          {lines
            ? lines.map((line, i) => (
                <span className="code-line" key={i}>
                  {line.map((token, j) => (
                    <span
                      key={j}
                      style={{
                        "--token-light": token.variants.light.color,
                        "--token-dark": token.variants.dark.color,
                      }}
                    >
                      {token.content}
                    </span>
                  ))}
                  {i < lines.length - 1 ? "\n" : ""}
                </span>
              ))
            : code}
        </code>
      </pre>
    </figure>
  );
}
