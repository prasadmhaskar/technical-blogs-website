// Only these constant fragments are composed into queries. Visitor input is passed as GROQ parameters.
const publicDocument = '!(_id in path("drafts.**")) && !(_id in path("versions.**"))';
const visible =
  "defined(slug.current) && defined(publishedAt) && dateTime(publishedAt) <= dateTime(now())";
const articles = `_type == "article" && ${publicDocument} && ${visible}`;
const term = '{_id, name, "slug": slug.current, description}';
const author =
  '{name, "slug": slug.current, bio, extendedBio, image, githubUrl, linkedinUrl, websiteUrl, email}';
const metrics = `"proseChars": coalesce(length(pt::text(body)), 0) + coalesce(length(array::join(body[_type == "callout"].text, " ")), 0),
  "codeLines": coalesce(math::sum(body[_type == "code" && defined(code)]{"lines": count(string::split(code, "\\n"))}.lines), 0)`;
const summary = `_id, title, "slug": slug.current, description, publishedAt, lastContentUpdatedAt, featured,
  coverImage, coverImageAlt, category->${term}, "tags": tags[]->${term}, ${metrics}`;
const detail = `${summary}, author->${author}, seoTitle, seoDescription, ogImage, githubUrl, linkedinUrl, _updatedAt,
  body[]{..., _type == "block" => {markDefs[]{..., _type == "internalLink" => {
    "slug": select(defined(reference->publishedAt) && dateTime(reference->publishedAt) <= dateTime(now()) => reference->slug.current)
  }}}}`;
const newest = "publishedAt desc, _id asc";
const searchable = `lower(array::join([coalesce(title, ""), coalesce(description, ""), coalesce(category->name, ""), coalesce(array::join(tags[]->name, " "), "")], " "))`;
const filters = `${articles} && ($category == "" || category->slug.current == $category)
  && ($tag == "" || $tag in tags[]->slug.current)
  && ($needle == "" || count(string::split(${searchable}, $needle)) > 1)`;

function list(sort) {
  return `{"total": count(*[${filters}]), "items": *[${filters}] | order(${sort})[$start...$end]{${summary}}}`;
}

export const FEATURED_LIMIT = 3;
export const queries = {
  featured: `*[${articles} && featured == true] | order(${newest})[0...${FEATURED_LIMIT}]{${summary}}`,
  latest: `*[${articles}] | order(${newest})[0...$limit]{${summary}}`,
  newest: list(newest),
  oldest: list("publishedAt asc, _id asc"),
  article: `*[${articles} && slug.current == $slug][0]{${detail}}`,
  draftArticle: `*[_type == "article" && slug.current == $slug][0]{${detail}}`,
  categories: `*[_type == "category" && ${publicDocument} && defined(slug.current)] | order(coalesce(order, 9999), name){
    _id, name, "slug": slug.current, description, icon, "count": count(*[${articles} && category._ref == ^._id])}`,
  tags: `*[_type == "tag" && ${publicDocument} && defined(slug.current)] | order(name)${term}`,
  category: `*[_type == "category" && ${publicDocument} && slug.current == $slug][0]${term}`,
  tag: `*[_type == "tag" && ${publicDocument} && slug.current == $slug][0]${term}`,
  author: `*[_type == "author" && ${publicDocument} && slug.current == $slug][0]${author}`,
  related: `*[${articles} && _id != $id]{
    ${summary}, "relevance": select(defined(category._ref) && category._ref == $categoryId => 2, 0)
      + coalesce(count(tags[_ref in $tagIds]), 0)
  }[relevance > 0] | order(relevance desc, ${newest})[0...3]`,
  neighbors: `{
    "previous": *[${articles} && (publishedAt < $date || (publishedAt == $date && _id < $id))] | order(publishedAt desc, _id desc)[0]{title, "slug": slug.current},
    "next": *[${articles} && (publishedAt > $date || (publishedAt == $date && _id > $id))] | order(publishedAt asc, _id asc)[0]{title, "slug": slug.current}
  }`,
  tagged: `*[${articles} && $tag in tags[]->slug.current] | order(${newest})[0...3]{title, "slug": slug.current}`,
  sitemap: `{
    "articles": *[${articles}]{ "slug": slug.current, "updated": coalesce(lastContentUpdatedAt, _updatedAt, publishedAt) },
    "categories": *[_type == "category" && ${publicDocument} && defined(slug.current)]{"slug": slug.current},
    "tags": *[_type == "tag" && ${publicDocument} && defined(slug.current)]{"slug": slug.current}
  }`,
  feed: `*[${articles}] | order(${newest})[0...50]{title, description, "slug": slug.current, publishedAt, "category":category->name}`,
};
