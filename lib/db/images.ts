import { supabase } from "@/lib/supabase";

export async function uploadImage(
  file: File | string,
  folder: string,
  userId: string
): Promise<string | null> {
  try {
    let blob: Blob;
    let ext = "jpg";

    if (typeof file === "string") {
      // Convert base64/data URL to blob
      const res = await fetch(file);
      blob = await res.blob();
      ext = blob.type.includes("png") ? "png" : "jpg";
    } else {
      blob = file;
      ext = file.name.split(".").pop() || "jpg";
    }

    const path = `${userId}/${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("images")
      .upload(path, blob, { upsert: true, contentType: blob.type || "image/jpeg" });

    if (error) return null;

    const { data } = supabase.storage.from("images").getPublicUrl(path);
    return data.publicUrl;
  } catch {
    return null;
  }
}
