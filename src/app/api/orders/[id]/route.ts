import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import { getOrderByIdForActorService } from "@/lib/services/order.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const order = await getOrderByIdForActorService(
      id,
      user.id,
      user.role === "ADMIN" ? "ADMIN" : "USER"
    );

    if (!order) {
      return apiError("Order not found.", 404);
    }

    return apiSuccess(order);
  } catch (error) {
    return handleApiException(error, "Failed to fetch order.");
  }
}
