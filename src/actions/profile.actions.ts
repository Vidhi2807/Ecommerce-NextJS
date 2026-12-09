"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requireAuth } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import type { ActionResult } from "@/types";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
});

export async function updateProfileNameAction(
  name: string
): Promise<ActionResult<{ name: string }>> {
  try {
    const authUser = await requireAuth();
    const parsed = profileSchema.safeParse({ name });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid name.",
      };
    }

    await connectToDatabase();
    await User.findByIdAndUpdate(authUser.id, { $set: { name: parsed.data.name } });
    revalidatePath("/profile");

    return {
      success: true,
      message: "Profile updated.",
      data: { name: parsed.data.name },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Could not update profile." };
  }
}
