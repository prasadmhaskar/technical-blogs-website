import { notFound } from "next/navigation";
import { getArticle, getConnections } from "@/sanity/lib/content";
import { articleMetadata } from "@/lib/seo";
import { Article } from "@/components/blog/Article";

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}
export async function generateMetadata({ params }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  return articleMetadata(article);
}
export default async function ArticlePage({ params }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const connections = await getConnections(article);
  return <Article article={article} connections={connections} />;
}
