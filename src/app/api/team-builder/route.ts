import { suggestTeam } from "@/lib/team-builder";
import { requireAuth } from "@/lib/auth";
import { teamRequirementSchema } from "@/lib/validations";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const { requirements } = teamRequirementSchema.parse(body);

    const result = await suggestTeam(requirements);
    return jsonOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}
