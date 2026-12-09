import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import Product from "@/models/Product";
import User from "@/models/User";
import { serializeProduct } from "@/lib/services/product.service";
import type { ProductDTO } from "@/types";

export async function getUserWishlistIdsService(userId: string): Promise<string[]> {
  if (!isDatabaseConfigured() || !mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();
  const user = await User.findById(userId).select("wishlist").lean();
  if (!user || !Array.isArray(user.wishlist)) return [];
  return user.wishlist.map((id) => id.toString());
}

export async function getUserWishlistProductsService(userId: string): Promise<ProductDTO[]> {
  const ids = await getUserWishlistIdsService(userId);
  if (ids.length === 0) return [];
  await connectToDatabase();
  const products = await Product.find({
    _id: { $in: ids },
    isActive: true,
  }).lean();
  return products.map((p) => serializeProduct(p as unknown as Record<string, unknown>));
}

export async function toggleWishlistService(
  userId: string,
  productId: string
): Promise<{ ids: string[]; added: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }
  await connectToDatabase();
  const user = await User.findById(userId).select("wishlist");
  if (!user) throw new Error("User not found");

  const exists = user.wishlist.some((id) => id.toString() === productId);
  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    const productExists = await Product.exists({ _id: productId, isActive: true });
    if (!productExists) throw new Error("Product not found");
    user.wishlist.push(new mongoose.Types.ObjectId(productId));
  }

  await user.save();
  return {
    ids: user.wishlist.map((id) => id.toString()),
    added: !exists,
  };
}

export async function syncWishlistAfterLoginService(
  userId: string,
  guestIds: string[]
): Promise<string[]> {
  await connectToDatabase();
  const validGuestIds = guestIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const user = await User.findById(userId).select("wishlist");
  if (!user) return [];

  const mergedSet = new Set([
    ...user.wishlist.map((id) => id.toString()),
    ...validGuestIds,
  ]);

  const activeProducts = await Product.find({
    _id: { $in: Array.from(mergedSet) },
    isActive: true,
  })
    .select("_id")
    .lean();

  const activeIds = activeProducts.map((p) => p._id.toString());
  user.wishlist = activeIds.map((id) => new mongoose.Types.ObjectId(id));
  await user.save();

  return activeIds;
}
