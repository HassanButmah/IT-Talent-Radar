import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { projectSchema } from "@/lib/validations";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { saveUpload } from "@/lib/upload";
import { indexProject } from "@/lib/indexer";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const ownerId = searchParams.get("ownerId");
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const projects = await prisma.project.findMany({
      where: ownerId ? { ownerId } : undefined,
      include: {
        owner: { select: { id: true, fullName: true, profileImage: true } },
        members: {
          include: {
            profile: {
              select: { id: true, fullName: true, profileImage: true },
            },
          },
        },
        skills: { include: { skill: true } },
      },
      orderBy: { createdAt: "desc" },
      take: Number.isFinite(limit) ? Math.max(1, Math.min(100, limit)) : 50,
    });

    return jsonOk(projects);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const form = request.headers
      .get("content-type")
      ?.includes("multipart/form-data")
      ? await request.formData()
      : null;
    const body = form
      ? JSON.parse(String(form.get("project")))
      : await request.json();
    const data = projectSchema.parse(body);

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });
    if (!profile) throw new Error("Profile not found");

    const cover = form?.get("image");
    const project = await prisma.$transaction(async (tx) => {
      const images =
        cover instanceof File ? [await saveUpload(cover, "projects", tx)] : [];
      return tx.project.create({
        data: {
          title: data.title,
          images,
          description: data.description,
          technologies: data.technologies,
          githubUrl: data.githubUrl || null,
          demoUrl: data.demoUrl || null,
          ownerId: profile.id,
          members: { create: { profileId: profile.id, role: "Owner" } },
        },
        include: {
          owner: true,
          members: { include: { profile: true } },
        },
      });
    });
    indexProject(project.id).catch(console.error);
    return jsonOk(project, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
