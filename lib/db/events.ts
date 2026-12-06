import { supabase } from "@/lib/supabase";
import type { AppEvent } from "@/lib/store";

function rowToEvent(r: Record<string, unknown>): AppEvent {
  return {
    id: r.id as string,
    title: r.title as string,
    date: r.date as string,
    time: r.time as string,
    location: r.location as string,
    lat: (r.lat as number) ?? 0,
    lng: (r.lng as number) ?? 0,
    type: r.type as string,
    rsvp: r.rsvp as number,
    max: r.max as number,
    organizer: r.organizer as string,
    banner: r.banner_url as string,
    tags: (r.tags as string[]) ?? [],
    description: r.description as string,
    rules: r.rules as string,
    attire: r.attire as string,
    vehicleTypes: r.vehicle_types as string,
    private: r.private as boolean,
    sponsored: r.sponsored as boolean,
    sponsor: r.sponsor as string,
  };
}

export async function fetchEvents(): Promise<AppEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("private", false)
    .order("date", { ascending: true });
  if (error || !data) return [];
  return data.map(rowToEvent);
}

export async function createEvent(e: Omit<AppEvent, "id">, userId: string): Promise<AppEvent | null> {
  const { data, error } = await supabase
    .from("events")
    .insert({
      user_id: userId,
      title: e.title, date: e.date, time: e.time, location: e.location,
      lat: e.lat || null, lng: e.lng || null, type: e.type,
      rsvp: 0, max: e.max, organizer: e.organizer, banner_url: e.banner,
      tags: e.tags, description: e.description, rules: e.rules,
      attire: e.attire, vehicle_types: e.vehicleTypes,
      private: e.private, sponsored: e.sponsored, sponsor: e.sponsor,
    })
    .select()
    .single();
  if (error || !data) return null;
  return rowToEvent(data);
}

export async function updateEvent(id: string, e: Partial<AppEvent>): Promise<boolean> {
  const patch: Record<string, unknown> = {};
  if (e.title !== undefined) patch.title = e.title;
  if (e.date !== undefined) patch.date = e.date;
  if (e.time !== undefined) patch.time = e.time;
  if (e.location !== undefined) patch.location = e.location;
  if (e.lat !== undefined) patch.lat = e.lat;
  if (e.lng !== undefined) patch.lng = e.lng;
  if (e.type !== undefined) patch.type = e.type;
  if (e.banner !== undefined) patch.banner_url = e.banner;
  if (e.tags !== undefined) patch.tags = e.tags;
  if (e.description !== undefined) patch.description = e.description;
  if (e.rules !== undefined) patch.rules = e.rules;
  if (e.attire !== undefined) patch.attire = e.attire;
  if (e.vehicleTypes !== undefined) patch.vehicle_types = e.vehicleTypes;
  if (e.private !== undefined) patch.private = e.private;
  if (e.sponsored !== undefined) patch.sponsored = e.sponsored;
  if (e.sponsor !== undefined) patch.sponsor = e.sponsor;
  const { error } = await supabase.from("events").update(patch).eq("id", id);
  return !error;
}

export async function deleteEvent(id: string): Promise<boolean> {
  const { error } = await supabase.from("events").delete().eq("id", id);
  return !error;
}

export async function toggleRsvp(eventId: string, userId: string, hasRsvp: boolean): Promise<boolean> {
  if (hasRsvp) {
    const { error } = await supabase.from("event_rsvps").delete()
      .eq("event_id", eventId).eq("user_id", userId);
    if (!error) {
      const { data } = await supabase.from("events").select("rsvp").eq("id", eventId).single();
      await supabase.from("events").update({ rsvp: Math.max(0, ((data?.rsvp as number) ?? 1) - 1) }).eq("id", eventId);
    }
    return !error;
  } else {
    const { error } = await supabase.from("event_rsvps").insert({ event_id: eventId, user_id: userId });
    if (!error) {
      const { data } = await supabase.from("events").select("rsvp").eq("id", eventId).single();
      await supabase.from("events").update({ rsvp: ((data?.rsvp as number) ?? 0) + 1 }).eq("id", eventId);
    }
    return !error;
  }
}

export async function fetchUserRsvps(userId: string): Promise<string[]> {
  const { data } = await supabase.from("event_rsvps").select("event_id").eq("user_id", userId);
  return (data ?? []).map((r: { event_id: string }) => r.event_id);
}
