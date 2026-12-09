import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { apiError, apiSuccess, handleApiException } from "@/lib/api-response";
import { getSessionUser, requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { listContactMessagesService } from "@/lib/services/admin.service";
import { contactSchema } from "@/lib/validations/contact";
import ContactMessage from "@/models/ContactMessage";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body.", 400);
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "Please complete all required fields properly.",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    await connectToDatabase();

    // Prevent duplicate accidental submissions within 60 seconds
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const duplicate = await ContactMessage.findOne({
      email: parsed.data.email,
      message: parsed.data.message,
      createdAt: { $gte: oneMinuteAgo },
    })
      .select("_id")
      .lean();

    if (duplicate) {
      return apiError(
        "This message was already submitted a moment ago. Please wait before sending again.",
        409
      );
    }

    const sessionUser = await getSessionUser();

    const created = await ContactMessage.create({
      name: parsed.data.name,
      email: parsed.data.email,
      topic: parsed.data.topic,
      message: parsed.data.message,
      status: "NEW",
      ...(sessionUser?.id && mongoose.Types.ObjectId.isValid(sessionUser.id)
        ? { user: new mongoose.Types.ObjectId(sessionUser.id) }
        : {}),
    });

    return apiSuccess(
      {
        _id: created._id.toString(),
        name: created.name,
        email: created.email,
        topic: created.topic,
        createdAt: created.createdAt.toISOString(),
      },
      201
    );
  } catch (error) {
    return handleApiException(error, "Unable to submit your message right now.");
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const status = req.nextUrl.searchParams.get("status") ?? undefined;
    const messages = await listContactMessagesService(status);
    return apiSuccess({ messages });
  } catch (error) {
    return handleApiException(error, "Failed to fetch contact messages.");
  }
}
