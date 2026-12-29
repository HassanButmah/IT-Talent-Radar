import { prisma } from "@/lib/prisma";
import { hashPassword, createToken, setAuthCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { indexStudentProfile } from "@/lib/indexer";

export async function POST(request: Request) {
  try {
    const rl = rateLimit(getRateLimitKey(request, "register"), 5, 60_000);
    if (!rl.success) return jsonError("Too many requests", 429);

    if (!process.env.JWT_SECRET)
      return jsonError("التسجيل غير متاح مؤقتًا", 503);
    const body = await request.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) return jsonError("Email already registered", 409);

    const existingStudent = await prisma.studentProfile.findUnique({
      where: { studentId: data.studentId },
    });
    if (existingStudent) return jsonError("Student ID already registered", 409);

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        profile: {
          create: {
            fullName: data.fullName,
            studentId: data.studentId,
          },
        },
      },
      include: { profile: true },
    });

    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setAuthCookie(token);

    if (user.profile) {
      indexStudentProfile(user.profile.id).catch(console.error);
    }

    return jsonOk(
      {
        user: { id: user.id, email: user.email, role: user.role },
        profile: user.profile,
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
