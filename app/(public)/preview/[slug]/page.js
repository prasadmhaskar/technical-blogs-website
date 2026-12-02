import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { previewClient } from "@/sanity/lib/client";
import { queries } from "@/sanity/lib/queries";
import { Article } from "@/components/blog/Article";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Editorial preview",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};
export default async function Preview({ params }) {
  if (!(await draftMode()).isEnabled) notFound();
  const client = previewClient();
  if (!client) notFound();
  const { slug } = await params;
  const article = await client.fetch(queries.draftArticle, { slug }, { cache: "no-store" });
  if (!article) notFound();
  return <Article article={article} preview />;
}
