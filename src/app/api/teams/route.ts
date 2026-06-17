import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");

    const teams = await prisma.team.findMany({
      where: eventId ? { eventId } : undefined,
      include: {
        members: { include: { profile: { select: { id: true, fullName: true, profileImage: true } } } },
        leader: { select: { id: true, fullName: true } },
        event: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return jsonOk(teams);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const body = await request.json();
    const { name, description, eventId, memberIds } = body;

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const team = await prisma.team.create({
      data: {
        name,
        description: description || "",
        eventId: eventId || null,
        leaderId: profile.id,
        members: {
          create: [
            { profileId: profile.id, role: "Leader" },
            ...(memberIds || []).map((id: string) => ({
              profileId: id,
              role: "Member",
            })),
          ],
        },
      },
      include: {
        members: { include: { profile: true } },
        leader: true,
      },
    });

    return jsonOk(team, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
