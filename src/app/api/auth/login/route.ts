import { prisma } from "@/lib/prisma";
import { verifyPassword, createToken, setAuthCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { jsonOk, jsonError, handleApiError } from "@/lib/api-response";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const rl = rateLimit(getRateLimitKey(request, "login"), 10, 60_000);
    if (!rl.success) return jsonError("Too many requests", 429);

    const body = await request.json();
    const data = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { profile: true },
    });

    if (!user) return jsonError("Invalid email or password", 401);

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) return jsonError("Invalid email or password", 401);

    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setAuthCookie(token);

    return jsonOk({
      user: { id: user.id, email: user.email, role: user.role },
      profile: user.profile,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
