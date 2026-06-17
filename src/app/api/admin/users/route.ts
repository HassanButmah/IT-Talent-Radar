import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      include: {
        profile: { select: { fullName: true, studentId: true, profileImage: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk(users);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { userId, role } = body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    await prisma.adminActionLog.create({
      data: {
        adminId: admin.userId,
        action: "UPDATE_USER_ROLE",
        target: userId,
        details: `Changed role to ${role}`,
      },
    });

    return jsonOk(user);
  } catch (error) {
    return handleApiError(error);
  }
}
