import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await getAuthUser())) return new Response(null, { status: 401 });
  const { id } = await params;
  const [file] = await prisma.$queryRaw<
    { content: Uint8Array; mime: string }[]
  >`SELECT content,mime FROM radar_media WHERE id=${id}`;
  if (!file) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file.content), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
