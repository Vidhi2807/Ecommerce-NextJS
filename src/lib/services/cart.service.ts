import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product, { type IProduct } from "@/models/Product";
import type { CartItemDTO } from "@/types";
import type { CartItemInput } from "@/lib/validations/cart";

export function getAvailableStockForVariant(
  product: Pick<IProduct, "stock" | "variants">,
  variantLabel: string
): number {
  if (!variantLabel || !product.variants || product.variants.length === 0) {
    return Math.max(0, product.stock);
  }
  const matched = product.variants.find((v) => v.label === variantLabel);
  if (!matched) {
    return Math.max(0, product.stock);
  }
  return Math.max(0, Math.min(product.stock, matched.stock));
}

function deduplicateItems(items: CartItemInput[]): CartItemInput[] {
  const map = new Map<string, CartItemInput>();
  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant?.trim() || "";
    const key = `${item.productId}::${variant}`;
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const existing = map.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      map.set(key, {
        productId: item.productId,
        variant,
        quantity: qty,
      });
    }
  }
  return Array.from(map.values());
}

async function sanitizeAndBuildCart(
  rawItems: CartItemInput[]
): Promise<{
  dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
  dtoItems: CartItemDTO[];
}> {
  const merged = deduplicateItems(rawItems);
  if (merged.length === 0) {
    return { dbItems: [], dtoItems: [] };
  }

  const productIds = Array.from(new Set(merged.map((i) => i.productId)));
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];
  const dtoItems: CartItemDTO[] = [];

  for (const item of merged) {
    const product = productMap.get(item.productId);
    if (!product) continue; // Remove deleted or inactive products

    let resolvedVariant = item.variant;
    if (product.variants && product.variants.length > 0 && resolvedVariant) {
      const validVariant = product.variants.find((v) => v.label === resolvedVariant);
      if (!validVariant) {
        resolvedVariant = product.variants[0].label;
      }
    }

    const availableStock = getAvailableStockForVariant(product as unknown as IProduct, resolvedVariant);
    if (availableStock <= 0) continue; // Remove out-of-stock items

    const clampedQty = Math.min(item.quantity, availableStock);
    if (clampedQty <= 0) continue;

    dbItems.push({
      product: new mongoose.Types.ObjectId(product._id.toString()),
      variant: resolvedVariant,
      quantity: clampedQty,
    });

    dtoItems.push({
      productId: product._id.toString(),
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/products/aeropods-1.svg",
      price: product.price,
      stock: availableStock,
      variant: resolvedVariant,
      quantity: clampedQty,
      isActive: product.isActive,
    });
  }

  return { dbItems, dtoItems };
}

export async function getUserCartService(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !cart.items.length) {
    return [];
  }

  const rawItems: CartItemInput[] = cart.items.map((i) => ({
    productId: i.product.toString(),
    variant: i.variant || "",
    quantity: i.quantity,
  }));

  const { dbItems, dtoItems } = await sanitizeAndBuildCart(rawItems);

  // Persist sanitized cart if stale/inactive items were removed or clamped
  if (dbItems.length !== cart.items.length || dbItems.some((item, idx) => item.quantity !== cart.items[idx]?.quantity)) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: dbItems } },
      { upsert: true }
    );
  }

  return dtoItems;
}

export async function replaceUserCartService(
  userId: string,
  items: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const { dbItems, dtoItems } = await sanitizeAndBuildCart(items);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return dtoItems;
}

export async function mergeGuestCartWithDbCartService(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const existingItems: CartItemInput[] = (existingCart?.items ?? []).map((i) => ({
    productId: i.product.toString(),
    variant: i.variant || "",
    quantity: i.quantity,
  }));

  const combined = [...existingItems, ...guestItems];
  const { dbItems, dtoItems } = await sanitizeAndBuildCart(combined);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return dtoItems;
}
