import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    const { id } = await params;

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const event = await prisma.event.findUnique({
      where: { id },
      include: { _count: { select: { registrations: true } } },
    });
    if (!event) return jsonError("Event not found", 404);

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return jsonError("Event is full", 400);
    }

    const registration = await prisma.eventRegistration.upsert({
      where: { eventId_profileId: { eventId: id, profileId: profile.id } },
      update: { status: "REGISTERED" },
      create: { eventId: id, profileId: profile.id },
    });

    await prisma.notification.create({
      data: {
        userId: auth.userId,
        title: "Event Registration",
        message: `You registered for ${event.title}`,
        type: "EVENT",
        link: `/club/events`,
      },
    });

    return jsonOk(registration, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    const { id } = await params;

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    await prisma.eventRegistration.update({
      where: { eventId_profileId: { eventId: id, profileId: profile.id } },
      data: { status: "CANCELLED" },
    });

    return jsonOk({ cancelled: true });
  } catch (error) {
    return handleApiError(error);
  }
}
