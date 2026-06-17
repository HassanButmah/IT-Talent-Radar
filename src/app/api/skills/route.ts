import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { skillSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";
import { indexStudentProfile } from "@/lib/indexer";

export async function GET() {
  const skills = await prisma.skill.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { students: true } } },
  });
  return jsonOk(skills);
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const body = await request.json();
    const data = skillSchema.parse(body);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    let skill = await prisma.skill.findFirst({
      where: { name: { equals: data.skillName, mode: "insensitive" } },
    });

    if (!skill) {
      skill = await prisma.skill.create({
        data: { name: data.skillName, category: "General" },
      });
    }

    const studentSkill = await prisma.studentSkill.upsert({
      where: { profileId_skillId: { profileId: profile.id, skillId: skill.id } },
      update: { level: data.level },
      create: { profileId: profile.id, skillId: skill.id, level: data.level },
      include: { skill: true },
    });

    indexStudentProfile(profile.id).catch(console.error);
    return jsonOk(studentSkill, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAuth();
    const { searchParams } = new URL(request.url);
    const skillId = searchParams.get("skillId");
    if (!skillId) throw new Error("skillId required");

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    await prisma.studentSkill.delete({
      where: { profileId_skillId: { profileId: profile.id, skillId } },
    });

    indexStudentProfile(profile.id).catch(console.error);
    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
