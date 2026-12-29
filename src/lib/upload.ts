import type { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";

export function validateImageFile(file: File) {
  if (
    !file.size ||
    file.size > 3 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw new Error("Invalid image");
}
export async function saveUpload(
  file: File,
  folder = "general",
  db: Prisma.TransactionClient = prisma,
) {
  validateImageFile(file);
  const bytes = Buffer.from(await file.arrayBuffer());
  const type =
    bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      ? "image/png"
      : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
        ? "image/jpeg"
        : bytes.toString("ascii", 0, 4) === "RIFF" &&
            bytes.toString("ascii", 8, 12) === "WEBP"
          ? "image/webp"
          : "";
  if (type !== file.type) throw new Error("Invalid image format");
  const id = randomUUID();
  await db.$executeRaw`CREATE TABLE IF NOT EXISTS radar_media (id text primary key, mime text NOT NULL, folder text NOT NULL, content bytea NOT NULL, created_at timestamptz DEFAULT now())`;
  await db.$executeRaw`INSERT INTO radar_media(id,mime,folder,content) VALUES (${id},${type},${folder},${bytes})`;
  return "/api/media/" + id;
}
