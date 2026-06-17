import { prisma } from "@/lib/prisma";
import { getAuthUser, requireAuth } from "@/lib/auth";
import { profileSchema } from "@/lib/validations";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { indexStudentProfile } from "@/lib/indexer";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: auth.userId },
    include: {
      skills: { include: { skill: true } },
      projects: true,
      certificates: true,
      workshopContribs: true,
      user: { select: { email: true, role: true } },
    },
  });

  if (!profile) return jsonError("Profile not found", 404);
  return jsonOk(profile);
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAuth();
    const body = await request.json();
    const data = profileSchema.parse(body);

    const profile = await prisma.studentProfile.update({
      where: { userId: auth.userId },
      data: {
        fullName: data.fullName,
        bio: data.bio,
        githubUrl: data.githubUrl || null,
        linkedinUrl: data.linkedinUrl || null,
        portfolioUrl: data.portfolioUrl || null,
      },
      include: { skills: { include: { skill: true } } },
    });

    indexStudentProfile(profile.id).catch(console.error);
    return jsonOk(profile);
  } catch (error) {
    return handleApiError(error);
  }
}
