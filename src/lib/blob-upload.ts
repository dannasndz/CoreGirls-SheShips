"use client";

import { upload } from "@vercel/blob/client";
import { buildBlobPathname, type UploadCategory } from "./blob-path";

/** Constancias: van al almacén privado y solo la administración puede abrirlas. */
export async function uploadDocument(file: File, userId: string): Promise<string> {
  const blob = await upload(buildBlobPathname(userId, "documents", file.name), file, {
    access: "private",
    handleUploadUrl: "/api/account/document/upload",
    contentType: file.type || undefined,
  });
  return blob.url;
}

export async function uploadFile(
  file: File,
  options: { userId: string; category: UploadCategory }
): Promise<string> {
  const pathname = buildBlobPathname(options.userId, options.category, file.name);
  const blob = await upload(pathname, file, {
    access: "public",
    handleUploadUrl: "/api/profile/upload",
    clientPayload: JSON.stringify({ category: options.category }),
    contentType: file.type || undefined,
  });
  return blob.url;
}
