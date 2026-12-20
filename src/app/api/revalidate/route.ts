import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { CONTENT_TAG } from "@/content";

/**
 * Sanity webhook: refreshes the cached content when an editor publishes.
 * Set it up in sanity.io/manage → API → Webhooks: POST to https://<site>/api/revalidate,
 * trigger on create/update/delete, with the secret from SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
  if (!isValidSignature) return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  if (body?._type === "bookingRequest") return NextResponse.json({ revalidated: false });

  revalidateTag(CONTENT_TAG, "max");
  return NextResponse.json({ revalidated: true, type: body?._type ?? null });
}
