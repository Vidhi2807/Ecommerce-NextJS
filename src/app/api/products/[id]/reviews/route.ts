import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-helpers";
import { getProductByIdOrSlug } from "@/lib/services/product.service";
import { getProductReviewsService } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductByIdOrSlug(id, false);
    if (!product) {
      return apiError("Product not found.", 404);
    }

    const user = await getSessionUser();
    const data = await getProductReviewsService(product._id, user?.id);
    return apiSuccess(data);
  } catch (error) {
    return handleApiException(error, "Failed to load product reviews.");
  }
}
