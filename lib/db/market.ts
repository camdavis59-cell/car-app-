import { supabase } from "@/lib/supabase";
import type { MarketListing } from "@/lib/store";

function rowToListing(r: Record<string, unknown>): MarketListing {
  const created = new Date(r.created_at as string);
  const diff = Date.now() - created.getTime();
  const posted = diff < 86400000
    ? `${Math.round(diff / 3600000)}h ago`
    : `${Math.round(diff / 86400000)} days ago`;
  return {
    id: r.id as string,
    title: r.title as string,
    price: r.price as number,
    category: r.category as string,
    condition: r.condition as string,
    seller: r.user_id as string,
    location: r.location as string,
    image: r.image_url as string,
    description: r.description as string,
    compatibleWith: r.compatible_with as string,
    posted,
  };
}

export async function fetchListings(): Promise<MarketListing[]> {
  const { data, error } = await supabase
    .from("market_listings")
    .select("*")
    .eq("sold", false)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map(rowToListing);
}

export async function createListing(l: Omit<MarketListing, "id" | "posted" | "seller">, userId: string): Promise<MarketListing | null> {
  const { data, error } = await supabase
    .from("market_listings")
    .insert({
      user_id: userId,
      title: l.title, price: l.price, category: l.category,
      condition: l.condition, location: l.location, image_url: l.image,
      description: l.description, compatible_with: l.compatibleWith,
    })
    .select()
    .single();
  if (error || !data) return null;
  return rowToListing(data);
}

export async function deleteListing(id: string): Promise<boolean> {
  const { error } = await supabase.from("market_listings").delete().eq("id", id);
  return !error;
}

export async function markSold(id: string): Promise<boolean> {
  const { error } = await supabase.from("market_listings").update({ sold: true }).eq("id", id);
  return !error;
}
