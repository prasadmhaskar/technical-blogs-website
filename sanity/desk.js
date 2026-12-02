import { Iframe } from "sanity-plugin-iframe-pane";
import { site } from "../config/site";
import { defaultApiVersion } from "../lib/env";
export function structure(S) {
  function articleList(title, filter) {
    const list = S.documentTypeList("article")
      .title(title)
      .apiVersion(process.env.NEXT_PUBLIC_SANITY_API_VERSION || defaultApiVersion)
      .filter(filter)
      .defaultOrdering([{ field: "publishedAt", direction: "desc" }]);
    return S.listItem().title(title).child(list);
  }
  return S.list()
    .title(site.name)
    .items([
      S.documentTypeListItem("article").title("All articles"),
      articleList("Draft articles", '_type == "article" && _id in path("drafts.**")'),
      articleList(
        "Published articles",
        '_type == "article" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))',
      ),
      articleList("Featured articles", '_type == "article" && featured == true'),
      S.divider(),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("tag").title("Tags"),
      S.documentTypeListItem("author").title("Author information"),
    ]);
}
export function documentNode(S, { schemaType }) {
  const views = [S.view.form()];
  if (schemaType === "article")
    views.push(
      S.view
        .component(Iframe)
        .title("Preview")
        .options({
          url: {
            origin: "same-origin",
            preview: (doc) =>
              doc?.slug?.current
                ? "/preview/" + encodeURIComponent(doc.slug.current)
                : new Error("Set a slug to preview this article."),
            draftMode: "/api/draft-mode/enable",
          },
          showDisplayUrl: false,
          reload: { button: true },
        }),
    );
  return S.document().views(views);
}
