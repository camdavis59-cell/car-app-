import { supabase } from "@/lib/supabase";
import type { Club } from "@/lib/store";

function rowToClub(r: Record<string, unknown>): Club & { userId?: string } {
  return {
    id: r.id as string,
    name: r.name as string,
    type: r.type as string,
    members: (r.member_count as number) ?? 0,
    location: r.location as string,
    description: r.description as string,
    banner: (r.banner_url as string) ?? "",
    public: r.public as boolean,
    fee: (r.fee as string) ?? "Free",
    tags: (r.tags as string[]) ?? [],
    rules: (r.rules as string) ?? "",
    meetSchedule: (r.meet_schedule as string) ?? "",
    adminHandle: (r.admin_handle as string) ?? "",
    userId: r.user_id as string,
  };
}

export async function fetchClubs(): Promise<(Club & { userId?: string })[]> {
  const { data, error } = await supabase
    .from("clubs")
    .select("*, club_members(count)")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((r: Record<string, unknown>) => {
    const count = (r.club_members as Array<{ count: number }>)?.[0]?.count ?? 0;
    return rowToClub({ ...r, member_count: count });
  });
}

export async function createClub(c: Omit<Club, "id" | "members">, userId: string): Promise<(Club & { userId?: string }) | null> {
  const { data, error } = await supabase
    .from("clubs")
    .insert({
      user_id: userId,
      name: c.name, type: c.type, location: c.location,
      description: c.description, banner_url: c.banner,
      public: c.public, fee: c.fee, tags: c.tags,
      rules: c.rules, meet_schedule: c.meetSchedule,
      admin_handle: c.adminHandle,
    })
    .select()
    .single();
  if (error || !data) return null;
  // Auto-join as creator
  await supabase.from("club_members").insert({ club_id: data.id, user_id: userId });
  return rowToClub({ ...data, member_count: 1 });
}

export async function updateClub(id: string, c: Partial<Club>): Promise<boolean> {
  const patch: Record<string, unknown> = {};
  if (c.name !== undefined) patch.name = c.name;
  if (c.type !== undefined) patch.type = c.type;
  if (c.location !== undefined) patch.location = c.location;
  if (c.description !== undefined) patch.description = c.description;
  if (c.banner !== undefined) patch.banner_url = c.banner;
  if (c.public !== undefined) patch.public = c.public;
  if (c.fee !== undefined) patch.fee = c.fee;
  if (c.tags !== undefined) patch.tags = c.tags;
  if (c.rules !== undefined) patch.rules = c.rules;
  if (c.meetSchedule !== undefined) patch.meet_schedule = c.meetSchedule;
  const { error } = await supabase.from("clubs").update(patch).eq("id", id);
  return !error;
}

export async function joinClub(clubId: string, userId: string): Promise<boolean> {
  const { error } = await supabase.from("club_members").insert({ club_id: clubId, user_id: userId });
  return !error;
}

export async function leaveClub(clubId: string, userId: string): Promise<boolean> {
  const { error } = await supabase.from("club_members").delete().eq("club_id", clubId).eq("user_id", userId);
  return !error;
}

export async function fetchUserMemberships(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from("club_members").select("club_id").eq("user_id", userId);
  if (error || !data) return [];
  return data.map((r: Record<string, unknown>) => r.club_id as string);
}

export async function fetchClubMembers(clubId: string): Promise<{ userId: string; handle: string; car: string }[]> {
  const { data, error } = await supabase
    .from("club_members")
    .select("user_id, profiles(handle, garage_cars(year, make, model))")
    .eq("club_id", clubId)
    .limit(20);
  if (error || !data) return [];
  return data.map((r: Record<string, unknown>) => {
    const profile = r.profiles as Record<string, unknown> | null;
    const cars = profile?.garage_cars as Array<{ year: number; make: string; model: string }> ?? [];
    const car = cars[0] ? `${cars[0].year} ${cars[0].make} ${cars[0].model}` : "No car listed";
    return { userId: r.user_id as string, handle: (profile?.handle as string) ?? "unknown", car };
  });
}
