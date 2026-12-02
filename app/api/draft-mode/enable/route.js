import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewClient } from "@/sanity/lib/client";

const memberSecret = `defined(*[_type == "sanity.previewUrlSecret" && _id in path("drafts.**")
  && source == "sanity-plugin-iframe-pane" && defined(userId) && secret == $secret
  && dateTime(_updatedAt) > dateTime(now()) - 3600][0]._id)`;
export async function GET(request) {
  const client = previewClient();
  if (!client)
    return new Response("Configure a server-side Sanity Viewer token to enable editorial previews.", {
      status: 503,
    });
  const params = new URL(request.url).searchParams;
  const secret = params.get("sanity-preview-secret");
  if (
    !secret ||
    secret.length > 256 ||
    !/^\/preview\/[a-z0-9-]+$/.test(params.get("sanity-preview-pathname") || "")
  )
    return new Response("Invalid preview request.", { status: 401 });
  // Only a member's private Studio pane secret may activate this site's draft mode.
  const permitted = await client
    .withConfig({ perspective: "raw" })
    .fetch(memberSecret, { secret }, { cache: "no-store" });
  if (!permitted) return new Response("Unauthorized.", { status: 401 });
  return defineEnableDraftMode({ client }).GET(request);
}
