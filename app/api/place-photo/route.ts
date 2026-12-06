import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref");
  if (!ref) return new NextResponse("ref required", { status: 400 });

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return new NextResponse("not configured", { status: 500 });

  // Sanitize: photo references are alphanumeric + hyphens only
  if (!/^[A-Za-z0-9_\-]+$/.test(ref)) {
    return new NextResponse("invalid ref", { status: 400 });
  }

  const url = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${ref}&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) return new NextResponse("photo not found", { status: 404 });

  const blob = await res.arrayBuffer();
  return new NextResponse(blob, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
