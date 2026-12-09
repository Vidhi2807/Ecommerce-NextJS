"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  createProductService,
  deleteOrSoftDeleteProductService,
  updateProductService,
} from "@/lib/services/product.service";
import { productSchema, productUpdateSchema } from "@/lib/validations/product";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateStorefrontProductPaths(productId?: string, slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/shop");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function createProductAction(
  input: unknown
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();

    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the product form validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const product = await createProductService(parsed.data);
    revalidateStorefrontProductPaths(product._id, product.slug);

    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to create product. Please try again." };
  }
}

export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();

    const parsed = productUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the product form validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await updateProductService(id, parsed.data);
    if (!updated) {
      return { success: false, error: "Product not found." };
    }

    revalidateStorefrontProductPaths(updated._id, updated.slug);

    return {
      success: true,
      message: "Product updated successfully.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to update product. Please try again." };
  }
}

export async function deleteProductAction(
  id: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdmin();

    const result = await deleteOrSoftDeleteProductService(id);
    if (!result.found) {
      return { success: false, error: "Product not found." };
    }

    revalidateStorefrontProductPaths(id);

    return {
      success: true,
      message: result.softDeleted
        ? "Product has existing orders, so it was deactivated (soft-deleted) from the storefront."
        : "Product permanently deleted.",
      data: { softDeleted: result.softDeleted },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to delete product. Please try again." };
  }
}
