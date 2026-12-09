"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { slugify } from "@/lib/services/product.service";
import { categorySchema } from "@/lib/validations/category";
import Category from "@/models/Category";
import type { ActionResult } from "@/types";

function revalidateCategoryPaths() {
  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
}

export async function createCategoryAction(input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix category validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    await connectToDatabase();
    const slug = slugify(parsed.data.name);
    const exists = await Category.exists({
      $or: [{ slug }, { name: new RegExp(`^${parsed.data.name}$`, "i") }],
    });
    if (exists) {
      return { success: false, error: "A category with this name already exists." };
    }

    await Category.create({
      ...parsed.data,
      slug,
    });

    revalidateCategoryPaths();
    return { success: true, message: "Category created successfully." };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to create category." };
  }
}

export async function updateCategoryAction(
  id: string,
  input: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid category ID." };
    }

    const parsed = categorySchema.partial().safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Invalid category fields." };
    }

    await connectToDatabase();
    const update: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.name) {
      update.slug = slugify(parsed.data.name);
    }

    const updated = await Category.findByIdAndUpdate(id, { $set: update }, { new: true });
    if (!updated) {
      return { success: false, error: "Category not found." };
    }

    revalidateCategoryPaths();
    return { success: true, message: "Category updated." };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to update category." };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid category ID." };
    }

    await connectToDatabase();
    await Category.findByIdAndDelete(id);
    revalidateCategoryPaths();
    return { success: true, message: "Category deleted." };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to delete category." };
  }
}
