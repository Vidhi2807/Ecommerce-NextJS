import { NextRequest } from "next/server";
import { apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import {
  getUserOrdersService,
  listAdminOrdersService,
} from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status") ?? undefined;
    const scope = sp.get("scope");

    if (user.role === "ADMIN" && scope === "admin") {
      const result = await listAdminOrdersService({
        status,
        search: sp.get("search") ?? undefined,
        page: sp.get("page") ? Number(sp.get("page")) : 1,
        limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
      });
      return apiSuccess(result);
    }

    const orders = await getUserOrdersService(user.id, status);
    return apiSuccess({ orders });
  } catch (error) {
    return handleApiException(error, "Failed to fetch orders.");
  }
}
