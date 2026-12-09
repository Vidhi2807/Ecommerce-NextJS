import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth-helpers";
import { OrderServiceError } from "@/lib/services/order.service";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export function handleApiException(error: unknown, fallbackMessage = "Internal server error") {
  if (error instanceof AuthError) {
    return apiError(error.message, error.status);
  }
  if (error instanceof OrderServiceError) {
    return apiError(error.message, error.status);
  }
  return apiError(fallbackMessage, 500);
}
