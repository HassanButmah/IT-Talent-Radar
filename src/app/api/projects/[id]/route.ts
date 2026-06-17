import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { projectSchema } from "@/lib/validations";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { indexProject } from "@/lib/indexer";
import { deleteDocument } from "@/lib/chroma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: true,
      members: { include: { profile: true } },
      skills: { include: { skill: true } },
    },
  });

  if (!project) return jsonError("Project not found", 404);
  return jsonOk(project);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const data = projectSchema.parse(body);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return jsonError("Project not found", 404);
    if (existing.ownerId !== profile.id && auth.role !== "ADMIN") {
      return jsonError("Forbidden", 403);
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        technologies: data.technologies,
        githubUrl: data.githubUrl || null,
        demoUrl: data.demoUrl || null,
      },
      include: { owner: true, members: { include: { profile: true } } },
    });

    indexProject(project.id).catch(console.error);
    return jsonOk(project);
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

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return jsonError("Project not found", 404);
    if (existing.ownerId !== profile?.id && auth.role !== "ADMIN") {
      return jsonError("Forbidden", 403);
    }

    await prisma.project.delete({ where: { id } });
    deleteDocument("projects", id).catch(console.error);

    return jsonOk({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
