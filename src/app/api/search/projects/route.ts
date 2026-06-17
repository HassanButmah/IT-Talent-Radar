import { searchProjects } from "@/lib/search";
import { requireAuth } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || undefined;
    const technology = searchParams.get("tech") || undefined;
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const results = await searchProjects({ query, technology, limit });
    return jsonOk(results);
  } catch (error) {
    return handleApiError(error);
  }
}
