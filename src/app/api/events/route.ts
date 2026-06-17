import { prisma } from "@/lib/prisma";
import { getAuthUser, requireAdmin } from "@/lib/auth";
import { eventSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const type = searchParams.get("type");

  const events = await prisma.event.findMany({
    where: {
      ...(status ? { status: status as "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED" } : {}),
      ...(type ? { type: type as "WORKSHOP" | "HACKATHON" | "MEETING" } : {}),
    },
    include: {
      _count: { select: { registrations: true, teams: true } },
    },
    orderBy: { startDate: "asc" },
  });

  return jsonOk(events);
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = eventSchema.parse(body);

    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        location: data.location,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        maxParticipants: data.maxParticipants,
      },
    });

    return jsonOk(event, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
