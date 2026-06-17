import { ragQuery } from "@/lib/search";
import { requireAuth } from "@/lib/auth";
import { assistantSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    await requireAuth();
    const rl = rateLimit(getRateLimitKey(request, "assistant"), 20, 60_000);
    if (!rl.success) throw new Error("Too many requests");

    const body = await request.json();
    const { question } = assistantSchema.parse(body);

    const result = await ragQuery(question);
    return jsonOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
