import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";
import { CONTENT_TAG } from "@/sanity/lib/client";
const types = new Set(["article", "category", "tag", "author"]);
export async function POST(request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) return Response.json({ error: "Webhook is not configured." }, { status: 503 });
  if (!request.headers.get("sanity-webhook-signature"))
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  let result;
  try {
    result = await parseBody(request, secret);
  } catch {
    return Response.json({ error: "Invalid webhook request." }, { status: 400 });
  }
  if (result.isValidSignature !== true)
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (!types.has(result.body?._type))
    return Response.json({ error: "Unsupported document type." }, { status: 400 });
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
