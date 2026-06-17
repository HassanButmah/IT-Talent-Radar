import { requireAdmin } from "@/lib/auth";
import { reindexAll } from "@/lib/indexer";
import { jsonOk, handleApiError } from "@/lib/api-response";

export async function POST() {
  try {
    await requireAdmin();
    await reindexAll();
    return jsonOk({ message: "Reindexing complete" });
  } catch (error) {
    return handleApiError(error);
  }
}
