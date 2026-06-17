import { searchTalent } from "@/lib/search";
import { requireAuth } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import type { SkillLevel } from "@prisma/client";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const rl = rateLimit(getRateLimitKey(request, "search"), 30, 60_000);
    if (!rl.success) throw new Error("Too many requests");

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || undefined;
    const skill = searchParams.get("skill") || undefined;
    const level = searchParams.get("level") as SkillLevel | undefined;
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const results = await searchTalent({ query, skill, level, limit });
    return jsonOk(results);
  } catch (error) {
    return handleApiError(error);
  }
}
