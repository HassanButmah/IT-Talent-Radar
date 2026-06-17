import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./public/uploads";
const MAX_SIZE = parseInt(process.env.MAX_UPLOAD_SIZE || "5242880", 10);

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
];

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf"];

export async function saveUpload(file: File, subfolder = "general"): Promise<string> {
  if (file.size > MAX_SIZE) {
    throw new Error(`File too large. Maximum size is ${MAX_SIZE / 1024 / 1024}MB`);
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("File type not allowed");
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw new Error("File extension not allowed");
  }

  const dir = path.join(UPLOAD_DIR, subfolder);
  await mkdir(dir, { recursive: true });

  const filename = `${uuidv4()}${ext}`;
  const filepath = path.join(dir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filepath, buffer);

  return `/uploads/${subfolder}/${filename}`;
}

export function validateImageFile(file: File) {
  const imageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (!imageTypes.includes(file.type)) {
    throw new Error("Only image files are allowed");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("Image too large");
  }
}
