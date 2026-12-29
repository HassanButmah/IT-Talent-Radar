import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "Unauthorized") {
      return jsonError("Unauthorized", 401);
    }
    if (error.message === "Forbidden") {
      return jsonError("Forbidden", 403);
    }
    if (error.name === "ZodError")
      return jsonError("راجع الحقول المطلوبة وصيغة الروابط", 400);
    if (error.message === "Too many requests")
      return jsonError("حاول لاحقًا", 429);
    return jsonError("تعذّر إتمام العملية. حاول مرة أخرى.", 400);
  }
  return jsonError("Internal server error", 500);
}
