"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin, requireAuth } from "@/lib/auth-helpers";
import {
  OrderServiceError,
  placeCodOrderService,
  transitionOrderStatusService,
} from "@/lib/services/order.service";
import {
  adminOrderStatusSchema,
  checkoutSchema,
  orderReasonSchema,
} from "@/lib/validations/order";
import type { ActionResult, OrderDTO } from "@/types";

function revalidateOrderPaths(orderId?: string) {
  revalidatePath("/orders");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function placeOrderAction(input: unknown): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();

    const parsed = checkoutSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the shipping address errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const order = await placeCodOrderService(user.id, parsed.data);
    revalidateOrderPaths(order._id);

    return {
      success: true,
      message: "Order placed successfully!",
      data: order,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof OrderServiceError) {
      return { success: false, error: error.message };
    }
    return {
      success: false,
      error: "Unable to place your order right now. Please try again.",
    };
  }
}

export async function cancelOrderAction(input: unknown): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();

    const parsed = orderReasonSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please provide a valid cancellation reason.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await transitionOrderStatusService({
      orderId: parsed.data.orderId,
      targetStatus: "CANCELLED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(updated._id);

    return {
      success: true,
      message: "Order cancelled and stock restored.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof OrderServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to cancel order. Please try again." };
  }
}

export async function requestReturnAction(input: unknown): Promise<ActionResult<OrderDTO>> {
  try {
    const user = await requireAuth();

    const parsed = orderReasonSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please provide a valid reason for your return request.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await transitionOrderStatusService({
      orderId: parsed.data.orderId,
      targetStatus: "RETURN_REQUESTED",
      actorId: user.id,
      actorRole: "USER",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(updated._id);

    return {
      success: true,
      message: "Return request submitted for admin review.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof OrderServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to submit return request." };
  }
}

export async function updateOrderStatusAction(
  input: unknown
): Promise<ActionResult<OrderDTO>> {
  try {
    const admin = await requireAdmin();

    const parsed = adminOrderStatusSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid order status update request.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await transitionOrderStatusService({
      orderId: parsed.data.orderId,
      targetStatus: parsed.data.status,
      actorId: admin.id,
      actorRole: "ADMIN",
      reason: parsed.data.reason,
    });

    revalidateOrderPaths(updated._id);

    return {
      success: true,
      message: `Order status updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof OrderServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Unable to update order status." };
  }
}
