import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { calculateOrderTotals } from "@/lib/pricing";
import {
  canTransitionOrderStatus,
  STATUS_RESTOCK_TARGETS,
  type OrderActor,
  type OrderStatus,
} from "@/lib/order-status";
import { getAvailableStockForVariant } from "@/lib/services/cart.service";
import Cart from "@/models/Cart";
import Order, { type IOrder } from "@/models/Order";
import Product, { type IProduct } from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import type { OrderDTO, ShippingAddressDTO } from "@/types";

export class OrderServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderServiceError";
    this.status = status;
  }
}

export function serializeOrder(doc: IOrder | Record<string, unknown>): OrderDTO {
  const o = doc as Record<string, unknown>;
  const rawUser = o.user as Record<string, unknown> | string;
  const userObj =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? {
          _id: String(rawUser._id),
          name: String(rawUser.name ?? ""),
          email: String(rawUser.email ?? ""),
        }
      : String(rawUser ?? "");

  const items = Array.isArray(o.items) ? o.items : [];
  const history = Array.isArray(o.statusHistory) ? o.statusHistory : [];

  return {
    _id: String(o._id),
    orderNumber: String(o.orderNumber ?? ""),
    user: userObj,
    items: items.map((item: Record<string, unknown>) => ({
      product: String(item.product),
      name: String(item.name ?? ""),
      image: String(item.image ?? ""),
      price: Number(item.price ?? 0),
      variant: String(item.variant ?? ""),
      quantity: Number(item.quantity ?? 0),
    })),
    shippingAddress: {
      fullName: String((o.shippingAddress as Record<string, unknown>)?.fullName ?? ""),
      phone: String((o.shippingAddress as Record<string, unknown>)?.phone ?? ""),
      address: String((o.shippingAddress as Record<string, unknown>)?.address ?? ""),
      city: String((o.shippingAddress as Record<string, unknown>)?.city ?? ""),
      state: String((o.shippingAddress as Record<string, unknown>)?.state ?? ""),
      pincode: String((o.shippingAddress as Record<string, unknown>)?.pincode ?? ""),
    },
    subtotal: Number(o.subtotal ?? 0),
    shippingFee: Number(o.shippingFee ?? 0),
    total: Number(o.total ?? 0),
    paymentMethod: "COD",
    status: String(o.status ?? "PENDING") as OrderStatus,
    statusHistory: history.map((h: Record<string, unknown>) => ({
      status: String(h.status ?? "PENDING") as OrderStatus,
      reason: h.reason ? String(h.reason) : "",
      updatedBy: h.updatedBy ? String(h.updatedBy) : undefined,
      actorRole: h.actorRole ? String(h.actorRole) : undefined,
      timestamp: h.timestamp
        ? new Date(String(h.timestamp)).toISOString()
        : new Date().toISOString(),
    })),
    deliveredAt: o.deliveredAt ? new Date(String(o.deliveredAt)).toISOString() : null,
    createdAt: o.createdAt ? new Date(String(o.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: o.updatedAt ? new Date(String(o.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `LUX-${datePart}-${randomPart}`;
}

async function decrementProductStockAtomic(
  productId: string,
  variant: string,
  quantity: number
): Promise<boolean> {
  if (variant) {
    const prod = await Product.findOne({
      _id: productId,
      isActive: true,
      stock: { $gte: quantity },
    }).lean();

    if (!prod) return false;

    const hasMatchingVariant = prod.variants?.some((v) => v.label === variant);
    if (hasMatchingVariant) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: quantity },
          variants: { $elemMatch: { label: variant, stock: { $gte: quantity } } },
        },
        {
          $inc: {
            stock: -quantity,
            salesCount: quantity,
            "variants.$.stock": -quantity,
          },
        },
        { new: true }
      );
      return Boolean(updated);
    }
  }

  const updated = await Product.findOneAndUpdate(
    {
      _id: productId,
      isActive: true,
      stock: { $gte: quantity },
    },
    {
      $inc: {
        stock: -quantity,
        salesCount: quantity,
      },
    },
    { new: true }
  );
  return Boolean(updated);
}

async function restoreProductStockAtomic(
  items: { product: mongoose.Types.ObjectId | string; variant: string; quantity: number }[]
) {
  for (const item of items) {
    const productId = item.product.toString();
    const prod = await Product.findById(productId).select("variants").lean();
    if (!prod) continue;

    const hasVariant = Boolean(item.variant && prod.variants?.some((v) => v.label === item.variant));
    if (hasVariant) {
      await Product.updateOne(
        { _id: productId, "variants.label": item.variant },
        {
          $inc: {
            stock: item.quantity,
            salesCount: -item.quantity,
            "variants.$.stock": item.quantity,
          },
        }
      );
    } else {
      await Product.updateOne(
        { _id: productId },
        {
          $inc: {
            stock: item.quantity,
            salesCount: -item.quantity,
          },
        }
      );
    }
    // Clamp salesCount >= 0 just in case
    await Product.updateOne({ _id: productId, salesCount: { $lt: 0 } }, { $set: { salesCount: 0 } });
  }
}

export async function placeCodOrderService(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<OrderDTO> {
  await connectToDatabase();

  // Always fetch cart from MongoDB — never trust client cart or prices
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new OrderServiceError("Your shopping cart is empty.", 400);
  }

  const productIds = Array.from(new Set(cart.items.map((i) => i.product.toString())));
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const cartItem of cart.items) {
    const product = productMap.get(cartItem.product.toString());
    if (!product) {
      throw new OrderServiceError(
        "One or more items in your cart are no longer available. Please review your cart.",
        400
      );
    }

    const available = getAvailableStockForVariant(
      product as unknown as IProduct,
      cartItem.variant || ""
    );

    if (available < cartItem.quantity) {
      throw new OrderServiceError(
        `Insufficient stock for "${product.name}"${
          cartItem.variant ? ` (${cartItem.variant})` : ""
        }. Available: ${available}.`,
        409
      );
    }

    orderItems.push({
      product: new mongoose.Types.ObjectId(product._id.toString()),
      name: product.name,
      image: product.images[0] || "/images/products/aeropods-1.svg",
      price: product.price,
      variant: cartItem.variant || "",
      quantity: cartItem.quantity,
    });
  }

  // Server-side price calculation only
  const rawSubtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { subtotal, shippingFee, total } = calculateOrderTotals(rawSubtotal);

  // Atomically decrement stock with rollback compensation on contention failure
  const decremented: typeof orderItems = [];
  for (const item of orderItems) {
    const ok = await decrementProductStockAtomic(
      item.product.toString(),
      item.variant,
      item.quantity
    );
    if (!ok) {
      await restoreProductStockAtomic(decremented);
      throw new OrderServiceError(
        `Insufficient stock for "${item.name}". Please review your cart and try again.`,
        409
      );
    }
    decremented.push(item);
  }

  try {
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: new mongoose.Types.ObjectId(userId),
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          reason: "Order placed via Cash on Delivery",
          updatedBy: new mongoose.Types.ObjectId(userId),
          actorRole: "USER",
          timestamp: new Date(),
        },
      ],
    });

    // Clear database cart
    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

    return serializeOrder(order);
  } catch (error) {
    await restoreProductStockAtomic(decremented);
    throw error;
  }
}

export async function getUserOrdersService(
  userId: string,
  statusFilter?: string
): Promise<OrderDTO[]> {
  await connectToDatabase();
  const query: Record<string, unknown> = { user: userId };
  if (statusFilter && statusFilter !== "ALL") {
    query.status = statusFilter;
  }
  const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
  return orders.map((o) => serializeOrder(o as unknown as Record<string, unknown>));
}

export async function getOrderByIdForActorService(
  orderId: string,
  actorId: string,
  actorRole: OrderActor
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const order = await Order.findById(orderId).populate("user", "name email").lean();
  if (!order) return null;

  if (actorRole !== "ADMIN") {
    const ownerId =
      typeof order.user === "object" && order.user && "_id" in order.user
        ? String((order.user as { _id: unknown })._id)
        : String(order.user);
    if (ownerId !== actorId) {
      throw new OrderServiceError("You do not have permission to view this order.", 403);
    }
  }

  return serializeOrder(order as unknown as Record<string, unknown>);
}

export async function transitionOrderStatusService(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: OrderActor;
  reason?: string;
}): Promise<OrderDTO> {
  const { orderId, targetStatus, actorId, actorRole, reason } = params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new OrderServiceError("Invalid order ID.", 400);
  }

  await connectToDatabase();
  const existing = await Order.findById(orderId);
  if (!existing) {
    throw new OrderServiceError("Order not found.", 404);
  }

  if (actorRole === "USER" && existing.user.toString() !== actorId) {
    throw new OrderServiceError("You are not authorized to modify this order.", 403);
  }

  const check = canTransitionOrderStatus(existing.status, targetStatus, actorRole, {
    deliveredAt: existing.deliveredAt,
    reason,
  });

  if (!check.allowed) {
    throw new OrderServiceError(check.error || "Invalid order status transition.", 400);
  }

  const updateFields: Record<string, unknown> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: targetStatus,
          reason: reason?.trim() || "",
          updatedBy: new mongoose.Types.ObjectId(actorId),
          actorRole,
          timestamp: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    throw new OrderServiceError(
      "Order status changed concurrently. Please refresh and try again.",
      409
    );
  }

  // Atomic stock restoration guard prevents double restocking
  if (STATUS_RESTOCK_TARGETS.has(targetStatus)) {
    const claimedForRestock = await Order.findOneAndUpdate(
      { _id: updated._id, status: targetStatus, stockRestored: false },
      { $set: { stockRestored: true } },
      { new: true }
    ).lean();

    if (claimedForRestock) {
      await restoreProductStockAtomic(claimedForRestock.items);
    }
  }

  // RevenueEntry tracking: SALE on DELIVERED, negative REFUND on RETURNED
  if (targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: Math.abs(updated.total),
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  } else if (targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(updated.total),
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated);
}

export async function listAdminOrdersService(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  if (params.search?.trim()) {
    const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const UserModel = mongoose.models.User;
    const matchingUsers = UserModel
      ? await UserModel.find({ email: regex }).select("_id").lean()
      : [];
    const userIds = matchingUsers.map((u) => (u as { _id: mongoose.Types.ObjectId })._id);

    query.$or = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: orders.map((o) => serializeOrder(o as unknown as Record<string, unknown>)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
