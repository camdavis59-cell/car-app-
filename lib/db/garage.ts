import { supabase } from "@/lib/supabase";
import type { GarageCar } from "@/lib/store";

function rowToCar(r: Record<string, unknown>): GarageCar {
  return {
    id: r.id as string,
    year: r.year as number,
    make: r.make as string,
    model: r.model as string,
    color: r.color as string,
    horsepower: r.horsepower as string,
    engine: r.engine as string,
    transmission: r.transmission as string,
    drivetrain: r.drivetrain as string,
    weight: r.weight as string,
    description: r.description as string,
    mods: (r.mods as string[]) ?? [],
    photos: (r.photos as string[]) ?? [],
  };
}

export async function fetchGarage(userId: string): Promise<GarageCar[]> {
  const { data, error } = await supabase
    .from("garage_cars")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data.map(rowToCar);
}

export async function createCar(car: Omit<GarageCar, "id">, userId: string): Promise<GarageCar | null> {
  const { data, error } = await supabase
    .from("garage_cars")
    .insert({ user_id: userId, ...car })
    .select()
    .single();
  if (error || !data) return null;
  return rowToCar(data);
}

export async function updateCar(id: string, patch: Partial<GarageCar>): Promise<boolean> {
  const { error } = await supabase.from("garage_cars").update(patch).eq("id", id);
  return !error;
}

export async function deleteCar(id: string): Promise<boolean> {
  const { error } = await supabase.from("garage_cars").delete().eq("id", id);
  return !error;
}
