import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { saveUpload } from "@/lib/upload";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("image") as File;

    if (!file) throw new Error("No file provided");

    const url = await saveUpload(file, "profiles");

    const profile = await prisma.studentProfile.update({
      where: { userId: auth.userId },
      data: { profileImage: url },
    });

    return jsonOk({ profileImage: profile.profileImage });
  } catch (error) {
    return handleApiError(error);
  }
}
