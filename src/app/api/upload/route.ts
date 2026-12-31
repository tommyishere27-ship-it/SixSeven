import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import { isAuthed } from "@/lib/auth";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX = 8 * 1024 * 1024; // 8MB

// public_read bucket declared in neon.ts; AWS_* creds injected by `neon deploy`.
const files = new Files({ adapter: neon({ bucket: "assets" }) });

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "Image too large (max 8MB)" }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const key = `products/${randomUUID()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  await files.upload(key, bytes, { contentType: file.type });

  // public_read object URL: <endpoint>/<bucket>/<key>
  const url = `${process.env.AWS_ENDPOINT_URL_S3}/assets/${key}`;
  return NextResponse.json({ url });
}
