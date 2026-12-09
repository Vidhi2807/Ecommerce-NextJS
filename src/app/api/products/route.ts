import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { getSessionUser, requireAdmin } from "@/lib/auth-helpers";
import { createProductService, listProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const includeInactiveRequested = sp.get("includeInactive") === "true";

    let includeInactive = false;
    if (includeInactiveRequested) {
      const user = await getSessionUser();
      includeInactive = user?.role === "ADMIN";
    }

    const idsParam = sp.get("ids");
    const ids = idsParam
      ? idsParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const result = await listProducts({
      ids,
      search: sp.get("search") ?? undefined,
      category: sp.get("category") ?? undefined,
      subCategory: sp.get("subCategory") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
      includeInactive,
    });

    return apiSuccess(result);
  } catch (error) {
    return handleApiException(error, "Failed to fetch products.");
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body.", 400);
    }

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed.", 400, parsed.error.flatten().fieldErrors);
    }

    const product = await createProductService(parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return apiSuccess(product, 201);
  } catch (error) {
    return handleApiException(error, "Failed to create product.");
  }
}
