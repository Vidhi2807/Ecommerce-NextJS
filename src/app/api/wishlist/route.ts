import { apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth-helpers";
import { getUserWishlistProductsService } from "@/lib/services/wishlist.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const products = await getUserWishlistProductsService(user.id);
    return apiSuccess({ products });
  } catch (error) {
    return handleApiException(error, "Failed to fetch wishlist.");
  }
}
