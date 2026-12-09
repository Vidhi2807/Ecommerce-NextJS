import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import ContactMessage from "@/models/ContactMessage";

const patchSchema = z.object({
  status: z.enum(["NEW", "READ", "RESOLVED"]),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Invalid message ID.", 400);
    }

    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Invalid status value.", 400);
    }

    await connectToDatabase();
    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { $set: { status: parsed.data.status } },
      { new: true }
    ).lean();

    if (!updated) {
      return apiError("Message not found.", 404);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/messages");

    return apiSuccess({
      _id: updated._id.toString(),
      status: updated.status,
    });
  } catch (error) {
    return handleApiException(error, "Failed to update message status.");
  }
}
