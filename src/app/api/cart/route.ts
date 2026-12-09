import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import {
  getUserCartService,
  mergeGuestCartWithDbCartService,
  replaceUserCartService,
} from "@/lib/services/cart.service";
import { cartPayloadSchema } from "@/lib/validations/cart";

export async function GET() {
  try {
    const user = await requireAuth();
    const items = await getUserCartService(user.id);
    return apiSuccess({ items });
  } catch (error) {
    return handleApiException(error, "Failed to fetch cart.");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body.", 400);
    }

    const parsed = cartPayloadSchema.safeParse({ items: body.items ?? [] });
    if (!parsed.success) {
      return apiError("Invalid cart payload.", 400, parsed.error.flatten().fieldErrors);
    }

    const shouldMerge = Boolean(body.merge);
    const items = shouldMerge
      ? await mergeGuestCartWithDbCartService(user.id, parsed.data.items)
      : await replaceUserCartService(user.id, parsed.data.items);

    return apiSuccess({ items });
  } catch (error) {
    return handleApiException(error, "Failed to update cart.");
  }
}
