import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const members = await prisma.studentProfile.findMany({
      where: search
        ? {
            OR: [
              { fullName: { contains: search, mode: "insensitive" } },
              { studentId: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        skills: { include: { skill: true } },
        _count: { select: { projects: true } },
      },
      orderBy: { fullName: "asc" },
    });

    return jsonOk(members);
  } catch (error) {
    return handleApiError(error);
  }
}
