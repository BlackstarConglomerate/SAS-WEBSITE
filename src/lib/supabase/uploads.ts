"use client";

import { supabase } from "./client";

export type UploadBucket = "logo-submissions" | "stat-proofs";

const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];
export const acceptImages = ACCEPTED.join(",");

/**
 * Shrink a picture in the browser before upload, so phone screenshots stay under the size limits.
 * Logos keep transparency (PNG); stat screenshots become JPEG.
 */
async function shrink(file: File, maxSide: number, type: "image/png" | "image/jpeg"): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("That picture couldn't be read."))), type, 0.85));
}

/** Uploads a picture into the signed-in user's own folder and returns its storage path. */
export async function uploadImage(bucket: UploadBucket, file: File, userId: string): Promise<string> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Use a PNG, JPG or WebP picture.");
  if (file.size > 20 * 1024 * 1024) throw new Error("That picture is too big. Use one under 20 MB.");
  const logo = bucket === "logo-submissions";
  const type = logo ? "image/png" : "image/jpeg";
  const blob = await shrink(file, logo ? 512 : 1920, type);
  const path = `${userId}/${crypto.randomUUID()}.${logo ? "png" : "jpg"}`;
  const { error } = await supabase().storage.from(bucket).upload(path, blob, { contentType: type, upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

/** Short-lived links for private pictures (pending logos, stat proofs). */
export async function signedUrls(bucket: UploadBucket, paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data, error } = await supabase().storage.from(bucket).createSignedUrls(paths, 60 * 60);
  if (error) throw new Error(error.message);
  return Object.fromEntries((data ?? []).flatMap((d) => (d.signedUrl && d.path ? [[d.path, d.signedUrl] as const] : [])));
}

/** Admin only: copy an approved logo into the public team-logos bucket and return its public URL. */
export async function publishLogo(submissionPath: string): Promise<string> {
  const sb = supabase();
  const { data, error } = await sb.storage.from("logo-submissions").download(submissionPath);
  if (error || !data) throw new Error(error?.message ?? "The logo couldn't be downloaded.");
  const dest = `${crypto.randomUUID()}.png`;
  const up = await sb.storage.from("team-logos").upload(dest, data, { contentType: "image/png", cacheControl: "31536000", upsert: false });
  if (up.error) throw new Error(up.error.message);
  return sb.storage.from("team-logos").getPublicUrl(dest).data.publicUrl;
}
