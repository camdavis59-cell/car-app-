import { supabase } from "@/lib/supabase";
import type { UserProfile } from "@/lib/store";

function rowToProfile(r: Record<string, unknown>): UserProfile {
  return {
    name: r.name as string,
    handle: r.handle as string,
    location: r.location as string,
    bio: r.bio as string,
    avatar: r.avatar_url as string,
    banner: r.banner_url as string,
    points: r.points as number,
    eventsAttended: r.events_attended as number,
    photosUploaded: r.photos_uploaded as number,
    following: r.following as number,
    followers: r.followers as number,
  };
}

export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error || !data) return null;
  return rowToProfile(data);
}

export async function updateProfile(userId: string, p: Partial<UserProfile>): Promise<boolean> {
  const patch: Record<string, unknown> = {};
  if (p.name !== undefined) patch.name = p.name;
  if (p.handle !== undefined) patch.handle = p.handle;
  if (p.location !== undefined) patch.location = p.location;
  if (p.bio !== undefined) patch.bio = p.bio;
  if (p.avatar !== undefined) patch.avatar_url = p.avatar;
  if (p.banner !== undefined) patch.banner_url = p.banner;
  const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
  return !error;
}
