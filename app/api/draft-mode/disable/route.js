import { draftMode } from "next/headers";

export async function POST(request) {
  const destination = new URL(request.url);
  // Next normalizes loopback names in request.url. The Host header preserves the browser's origin.
  const host = request.headers.get("host");
  if (host) destination.host = host;
  if (request.headers.get("origin") !== destination.origin) {
    return new Response("Invalid origin.", { status: 403 });
  }
  (await draftMode()).disable();
  return new Response(null, {
    status: 303,
    headers: { Location: "/", "Cache-Control": "private, no-store" },
  });
}
