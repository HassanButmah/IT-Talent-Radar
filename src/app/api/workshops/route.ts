import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { workshopSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";
import { indexStudentProfile } from "@/lib/indexer";

export async function GET() {
  const auth = await requireAuth();
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: auth.userId },
  });
  if (!profile) throw new Error("Profile not found");

  const workshops = await prisma.workshopContribution.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
  });
  return jsonOk(workshops);
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const body = await request.json();
    const data = workshopSchema.parse(body);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const workshop = await prisma.workshopContribution.create({
      data: {
        title: data.title,
        description: data.description,
        eventDate: data.eventDate ? new Date(data.eventDate) : null,
        profileId: profile.id,
      },
    });

    indexStudentProfile(profile.id).catch(console.error);
    return jsonOk(workshop, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
