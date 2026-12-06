import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SHOP_TYPES = [
  { googleType: "tire_store",      shopType: "tires"    },
  { googleType: "car_repair",      shopType: "mechanic" },
  { googleType: "car_wash",        shopType: "detail"   },
  { googleType: "car_dealer",      shopType: "dealer"   },
  { googleType: "auto_parts_store", shopType: "mod"     },
];

const MIAMI_LAT = 25.7617;
const MIAMI_LNG = -80.1918;
const RADIUS = 25000; // 25km — covers Greater Miami
const MIN_RATING = 4.2;
const MIN_REVIEWS = 30;

const AUTOMOTIVE_KEYWORDS = [
  "auto", "motor", "tire", "tyre", "detail", "garage", "performance",
  "speed", "wheel", "car", "lube", "brake", "exhaust", "tuner", "tune",
  "muffler", "transmission", "collision", "body shop", "bodywork",
  "detailing", "carwash", "wash", "bmw", "mercedes", "porsche", "ferrari",
  "lamborghini", "audi", "lexus", "acura", "infiniti", "cadillac",
  "chevrolet", "chevy", "ford", "dodge", "jeep", "ram", "toyota",
  "honda", "nissan", "hyundai", "kia", "mazda", "subaru", "volvo",
  "vehicle", "automotive", "mechanic", "repair", "service center",
];

function isAutomotiveName(name: string): boolean {
  const lower = name.toLowerCase();
  return AUTOMOTIVE_KEYWORDS.some(kw => lower.includes(kw));
}

async function fetchPlaces(type: string, apiKey: string) {
  const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
  url.searchParams.set("location", `${MIAMI_LAT},${MIAMI_LNG}`);
  url.searchParams.set("radius", String(RADIUS));
  url.searchParams.set("type", type);
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString());
  const data = await res.json();
  return (data.results ?? []) as Record<string, unknown>[];
}

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "GOOGLE_PLACES_API_KEY not set" }, { status: 500 });

  // Use service role key (passed in body) for inserts that bypass RLS
  const { serviceRoleKey } = await request.json().catch(() => ({})) as { serviceRoleKey?: string };
  if (!serviceRoleKey) return NextResponse.json({ error: "serviceRoleKey required" }, { status: 400 });

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey
  );

  let imported = 0;
  let skipped = 0;

  for (const { googleType, shopType } of SHOP_TYPES) {
    const places = await fetchPlaces(googleType, apiKey);

    for (const place of places) {
      const rating = (place.rating as number) ?? 0;
      const reviewCount = (place.user_ratings_total as number) ?? 0;

      if (rating < MIN_RATING || reviewCount < MIN_REVIEWS) { skipped++; continue; }
      if (!isAutomotiveName(place.name as string)) { skipped++; continue; }

      const geometry = place.geometry as { location: { lat: number; lng: number } };
      const photos = place.photos as Array<{ photo_reference: string }> | undefined;
      // Store only the reference — never embed the API key in a stored URL
      const photoRef = photos?.[0]?.photo_reference ?? "";

      const { error } = await supabase
        .from("shops")
        .upsert({
          google_place_id: place.place_id as string,
          name: place.name as string,
          type: shopType,
          lat: geometry.location.lat,
          lng: geometry.location.lng,
          address: (place.vicinity as string) ?? "",
          rating,
          review_count: reviewCount,
          photo_url: photoRef ? `/api/place-photo?ref=${photoRef}` : "",
          partner: false,
          verified: false,
        }, { onConflict: "google_place_id" });

      if (!error) imported++; else skipped++;
    }
  }

  return NextResponse.json({ imported, skipped });
}
