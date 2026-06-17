import { getAuthUserWithProfile } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function GET() {
  const auth = await getAuthUserWithProfile();
  if (!auth) return jsonError("Unauthorized", 401);
  return jsonOk(auth);
}
