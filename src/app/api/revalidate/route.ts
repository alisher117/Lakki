import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { CONTENT_TAG } from "@/content";

/**
 * Sanity webhook: refreshes the cached content when an editor publishes.
 * Set up in sanity.io/manage → API → Webhooks as «Lakki site refresh»: POST to https://<site>/api/revalidate on
 * create/update/delete of anything but booking requests, signed with the secret in SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
  if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  if (body?._type === "bookingRequest") return NextResponse.json({ revalidated: false });

  // Expire now rather than serve stale-while-revalidate: the next visitor, often the editor checking their change,
  // already gets the published content.
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true, type: body?._type ?? null });
}
