import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { saveUpload } from "@/lib/upload";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { indexProject } from "@/lib/indexer";

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("image") as File;
    const projectId = formData.get("projectId") as string;

    if (!file || !projectId) throw new Error("Image and projectId required");

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: auth.userId },
    });

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return jsonError("Project not found", 404);
    if (project.ownerId !== profile?.id && auth.role !== "ADMIN") {
      return jsonError("Forbidden", 403);
    }

    const url = await saveUpload(file, "projects");
    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { images: { push: url } },
    });

    indexProject(updated.id).catch(console.error);
    return jsonOk({ images: updated.images });
  } catch (error) {
    return handleApiError(error);
  }
}
