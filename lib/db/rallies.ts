import { supabase } from "@/lib/supabase";
import type { Rally } from "@/lib/store";

function rowToRally(r: Record<string, unknown>): Rally {
  return {
    id: r.id as string,
    name: r.name as string,
    date: r.date as string,
    startLocation: r.start_location as string,
    endLocation: r.end_location as string,
    stops: (r.stops as string[]) ?? [],
    description: r.description as string,
    banner: r.banner_url as string,
    members: [],
    maxCars: r.max_cars as number,
    fundraiser: r.fundraiser as boolean,
    goal: r.goal as number,
    raised: r.raised as number,
    status: r.status as "upcoming" | "active" | "completed",
  };
}

export async function fetchRallies(): Promise<Rally[]> {
  const { data, error } = await supabase
    .from("rallies")
    .select("*")
    .order("date", { ascending: true });
  if (error || !data) return [];
  return data.map(rowToRally);
}

export async function createRally(r: Omit<Rally, "id">, userId: string): Promise<Rally | null> {
  const { data, error } = await supabase
    .from("rallies")
    .insert({
      user_id: userId,
      name: r.name, date: r.date,
      start_location: r.startLocation, end_location: r.endLocation,
      stops: r.stops, description: r.description, banner_url: r.banner,
      max_cars: r.maxCars, fundraiser: r.fundraiser,
      goal: r.goal, raised: r.raised, status: r.status,
    })
    .select()
    .single();
  if (error || !data) return null;
  return rowToRally(data);
}

export async function updateRally(id: string, r: Partial<Rally>): Promise<boolean> {
  const patch: Record<string, unknown> = {};
  if (r.name !== undefined) patch.name = r.name;
  if (r.date !== undefined) patch.date = r.date;
  if (r.startLocation !== undefined) patch.start_location = r.startLocation;
  if (r.endLocation !== undefined) patch.end_location = r.endLocation;
  if (r.stops !== undefined) patch.stops = r.stops;
  if (r.description !== undefined) patch.description = r.description;
  if (r.banner !== undefined) patch.banner_url = r.banner;
  if (r.maxCars !== undefined) patch.max_cars = r.maxCars;
  if (r.fundraiser !== undefined) patch.fundraiser = r.fundraiser;
  if (r.goal !== undefined) patch.goal = r.goal;
  if (r.status !== undefined) patch.status = r.status;
  const { error } = await supabase.from("rallies").update(patch).eq("id", id);
  return !error;
}
