import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { eventId, status } = body;

    const event = await prisma.event.update({
      where: { id: eventId },
      data: { status },
    });

    await prisma.adminActionLog.create({
      data: {
        adminId: admin.userId,
        action: "UPDATE_EVENT_STATUS",
        target: eventId,
        details: `Changed status to ${status}`,
      },
    });

    return jsonOk(event);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");
    if (!eventId) throw new Error("eventId required");

    await prisma.event.delete({ where: { id: eventId } });

    await prisma.adminActionLog.create({
      data: {
        adminId: admin.userId,
        action: "DELETE_EVENT",
        target: eventId,
      },
    });

    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
