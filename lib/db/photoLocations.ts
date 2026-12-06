import { supabase } from "@/lib/supabase";
import type { PhotoLocation, PhotoSubmission } from "@/lib/store";

function rowToLocation(r: Record<string, unknown>, submissions: PhotoSubmission[] = []): PhotoLocation {
  return {
    id: r.id as string,
    lat: r.lat as number,
    lng: r.lng as number,
    name: r.name as string,
    description: r.description as string,
    cover: r.cover_url as string,
    photos: submissions,
  };
}

function rowToSubmission(r: Record<string, unknown>): PhotoSubmission {
  const created = new Date(r.created_at as string);
  const diff = Date.now() - created.getTime();
  const ago = diff < 3600000
    ? `${Math.round(diff / 60000)}m`
    : diff < 86400000
    ? `${Math.round(diff / 3600000)}h`
    : `${Math.round(diff / 86400000)}d`;
  return {
    id: r.id as string,
    url: r.url as string,
    user: r.user_id as string,
    car: r.car as string,
    likes: r.likes as number,
    ago,
  };
}

export async function fetchPhotoLocations(): Promise<PhotoLocation[]> {
  const { data, error } = await supabase
    .from("photo_locations")
    .select("*, photo_submissions(*)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r: Record<string, unknown>) => {
    const subs = ((r.photo_submissions as Record<string, unknown>[]) ?? []).map(rowToSubmission);
    return rowToLocation(r, subs);
  });
}

export async function createPhotoLocation(p: Omit<PhotoLocation, "id" | "photos">, userId: string): Promise<PhotoLocation | null> {
  const { data, error } = await supabase
    .from("photo_locations")
    .insert({ user_id: userId, lat: p.lat, lng: p.lng, name: p.name, description: p.description, cover_url: p.cover })
    .select()
    .single();
  if (error || !data) return null;
  return rowToLocation(data, []);
}

export async function updatePhotoLocation(id: string, p: Partial<PhotoLocation>): Promise<boolean> {
  const patch: Record<string, unknown> = {};
  if (p.name !== undefined) patch.name = p.name;
  if (p.description !== undefined) patch.description = p.description;
  if (p.cover !== undefined) patch.cover_url = p.cover;
  if (p.lat !== undefined) patch.lat = p.lat;
  if (p.lng !== undefined) patch.lng = p.lng;
  const { error } = await supabase.from("photo_locations").update(patch).eq("id", id);
  return !error;
}

export async function addPhotoSubmission(locationId: string, userId: string, url: string, car: string): Promise<PhotoSubmission | null> {
  const { data, error } = await supabase
    .from("photo_submissions")
    .insert({ location_id: locationId, user_id: userId, url, car, likes: 0 })
    .select()
    .single();
  if (error || !data) return null;
  return rowToSubmission(data);
}
