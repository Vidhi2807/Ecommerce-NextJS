import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { getSessionUser, requireAdmin } from "@/lib/auth-helpers";
import {
  deleteOrSoftDeleteProductService,
  getProductByIdOrSlug,
  updateProductService,
} from "@/lib/services/product.service";
import { productSchema, productUpdateSchema } from "@/lib/validations/product";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const user = await getSessionUser();
    const product = await getProductByIdOrSlug(id, user?.role === "ADMIN");
    if (!product) {
      return apiError("Product not found.", 404);
    }
    return apiSuccess(product);
  } catch (error) {
    return handleApiException(error, "Failed to fetch product.");
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body.", 400);

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed.", 400, parsed.error.flatten().fieldErrors);
    }

    const updated = await updateProductService(id, parsed.data);
    if (!updated) return apiError("Product not found.", 404);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated._id}`);
    revalidatePath(`/products/${updated.slug}`);
    revalidatePath("/admin/products");

    return apiSuccess(updated);
  } catch (error) {
    return handleApiException(error, "Failed to update product.");
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    if (!body) return apiError("Invalid JSON request body.", 400);

    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed.", 400, parsed.error.flatten().fieldErrors);
    }

    const updated = await updateProductService(id, parsed.data);
    if (!updated) return apiError("Product not found.", 404);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated._id}`);
    revalidatePath(`/products/${updated.slug}`);
    revalidatePath("/admin/products");

    return apiSuccess(updated);
  } catch (error) {
    return handleApiException(error, "Failed to update product.");
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const result = await deleteOrSoftDeleteProductService(id);
    if (!result.found) return apiError("Product not found.", 404);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");

    return apiSuccess({
      softDeleted: result.softDeleted,
      message: result.softDeleted
        ? "Product deactivated because it is referenced by existing orders."
        : "Product deleted permanently.",
    });
  } catch (error) {
    return handleApiException(error, "Failed to delete product.");
  }
}
