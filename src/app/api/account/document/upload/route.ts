export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { DOCUMENT_MAX_BYTES, DOCUMENT_TYPES } from "@/lib/account";
import { parseBlobPathname } from "@/lib/blob-path";
import { currentUserId, fail, route } from "@/lib/api-server";

/** Permiso para subir una constancia al almacén privado, separado del de fotos y certificados. */
export const POST = route("POST /api/account/document/upload", async (request: Request) => {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized", 401);

  // Sin almacén privado no se sube nada: una constancia nunca debe caer en el público.
  const token = process.env.BLOB_PRIVATE_READ_WRITE_TOKEN;
  if (!token) {
    console.error("Falta BLOB_PRIVATE_READ_WRITE_TOKEN: no se pueden subir constancias.");
    return fail("documents_unavailable", 503);
  }

  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (body?.type !== "blob.generate-client-token") return fail("invalid_upload", 400);
  if (parseBlobPathname(body.payload.pathname, userId)?.category !== "documents") return fail("invalid_upload", 400);

  return NextResponse.json(await handleUpload({
    body, request, token,
    onBeforeGenerateToken: async () => ({
      allowedContentTypes: DOCUMENT_TYPES, maximumSizeInBytes: DOCUMENT_MAX_BYTES, addRandomSuffix: true,
    }),
  }));
});
