import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { certificateSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";
import { indexStudentProfile } from "@/lib/indexer";

export async function GET() {
  const auth = await requireAuth();
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: auth.userId },
  });
  if (!profile) throw new Error("Profile not found");

  const certificates = await prisma.certificate.findMany({
    where: { profileId: profile.id },
    orderBy: { issueDate: "desc" },
  });
  return jsonOk(certificates);
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const body = await request.json();
    const data = certificateSchema.parse(body);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const certificate = await prisma.certificate.create({
      data: {
        title: data.title,
        issuer: data.issuer,
        description: data.description || "",
        issueDate: new Date(data.issueDate),
        profileId: profile.id,
      },
    });

    indexStudentProfile(profile.id).catch(console.error);
    return jsonOk(certificate, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
