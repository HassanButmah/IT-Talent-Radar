import {
  getDashboardStats,
  getSkillDistribution,
  getTechnologyStats,
  getTopContributors,
} from "@/lib/team-builder";
import { requireAuth } from "@/lib/auth";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAuth();

    const [stats, skillDistribution, technologies, topContributors] = await Promise.all([
      getDashboardStats(),
      getSkillDistribution(),
      getTechnologyStats(),
      getTopContributors(10),
    ]);

    return jsonOk({ stats, skillDistribution, technologies, topContributors });
  } catch (error) {
    return handleApiError(error);
  }
}
