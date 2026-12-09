import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import Category from "@/models/Category";
import Product, { type IProduct } from "@/models/Product";
import Order from "@/models/Order";
import Review from "@/models/Review";
import Cart from "@/models/Cart";
import type { ProductDTO } from "@/types";
import type { ProductFormInput, ProductUpdateInput } from "@/lib/validations/product";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CARD_FIELDS_PROJECTION =
  "name slug price originalPrice stock category subCategory brand images variants rating numReviews isActive isFeatured isNewArrival isBestSeller salesCount createdAt updatedAt";

export function serializeProduct(doc: IProduct | Record<string, unknown>): ProductDTO {
  const p = doc as Record<string, unknown>;
  const rawVariants = Array.isArray(p.variants) ? p.variants : [];
  const rawSpecs = Array.isArray(p.specs) ? p.specs : [];
  const price = Number(p.price ?? 0);
  const originalPrice = Number(p.originalPrice ?? 0) || price;

  return {
    _id: String(p._id),
    name: String(p.name ?? ""),
    slug: String(p.slug ?? ""),
    description: String(p.description ?? ""),
    price,
    originalPrice,
    stock: Number(p.stock ?? 0),
    category: String(p.category ?? ""),
    subCategory: String(p.subCategory ?? ""),
    brand: String(p.brand ?? ""),
    images: Array.isArray(p.images) ? p.images.map(String) : [],
    variants: rawVariants.map((v: Record<string, unknown>) => ({
      label: String(v.label ?? ""),
      colorHex: v.colorHex ? String(v.colorHex) : undefined,
      stock: Number(v.stock ?? 0),
    })),
    specs: rawSpecs.map((s: Record<string, unknown>) => ({
      label: String(s.label ?? ""),
      value: String(s.value ?? ""),
    })),
    rating: Number(p.rating ?? 0),
    numReviews: Number(p.numReviews ?? 0),
    isActive: Boolean(p.isActive ?? true),
    isFeatured: Boolean(p.isFeatured ?? false),
    isNewArrival: Boolean(p.isNewArrival ?? false),
    isBestSeller: Boolean(p.isBestSeller ?? false),
    salesCount: Number(p.salesCount ?? 0),
    createdAt: p.createdAt ? new Date(String(p.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: p.updatedAt ? new Date(String(p.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

export interface ProductQueryFilters {
  ids?: string[];
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  onlyNew?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: {
    categories: string[];
    subCategories: string[];
    brands: string[];
  };
}

export async function listProducts(filters: ProductQueryFilters = {}): Promise<ProductListResult> {
  if (!isDatabaseConfigured()) {
    return {
      products: [],
      total: 0,
      page: 1,
      limit: filters.limit ?? 12,
      totalPages: 1,
      facets: { categories: [], subCategories: [], brands: [] },
    };
  }

  await connectToDatabase();

  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(filters.limit) || 12));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};
  if (!filters.includeInactive) {
    query.isActive = true;
  }

  if (filters.onlyNew) {
    query.isNewArrival = true;
  }

  if (filters.ids && filters.ids.length > 0) {
    const validIds = filters.ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    query._id = { $in: validIds };
  }

  if (filters.search?.trim()) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { name: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
      { description: regex },
    ];
  }

  if (filters.category?.trim()) {
    query.category = new RegExp(
      `^${filters.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }

  if (filters.subCategory?.trim()) {
    query.subCategory = new RegExp(
      `^${filters.subCategory.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }

  if (filters.brand?.trim()) {
    query.brand = new RegExp(
      `^${filters.brand.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }

  const priceQuery: Record<string, number> = {};
  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice) && filters.minPrice >= 0) {
    priceQuery.$gte = Number(filters.minPrice);
  }
  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice) && filters.maxPrice > 0) {
    priceQuery.$lte = Number(filters.maxPrice);
  }
  if (Object.keys(priceQuery).length > 0) {
    query.price = priceQuery;
  }

  let sortOption: Record<string, 1 | -1> = { isFeatured: -1, createdAt: -1 };
  switch (filters.sort) {
    case "price_asc":
      sortOption = { price: 1, createdAt: -1 };
      break;
    case "price_desc":
      sortOption = { price: -1, createdAt: -1 };
      break;
    case "rating":
      sortOption = { rating: -1, numReviews: -1, createdAt: -1 };
      break;
    case "bestselling":
    case "popularity":
      sortOption = { salesCount: -1, rating: -1 };
      break;
    case "newest":
      sortOption = { isNewArrival: -1, createdAt: -1 };
      break;
    case "featured":
    default:
      sortOption = { isFeatured: -1, createdAt: -1 };
      break;
  }

  const facetBaseMatch: Record<string, unknown> = filters.includeInactive ? {} : { isActive: true };
  const subCatMatch: Record<string, unknown> = { ...facetBaseMatch };
  if (filters.category?.trim()) {
    subCatMatch.category = new RegExp(
      `^${filters.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }

  const [docs, total, categories, subCategories, brands] = await Promise.all([
    Product.find(query)
      .select(filters.includeInactive ? `${CARD_FIELDS_PROJECTION} description specs` : CARD_FIELDS_PROJECTION)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
    Product.distinct("category", facetBaseMatch),
    Product.distinct("subCategory", subCatMatch),
    Product.distinct("brand", facetBaseMatch),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    facets: {
      categories: (categories as string[]).sort(),
      subCategories: (subCategories as string[]).sort(),
      brands: (brands as string[]).sort(),
    },
  };
}

export interface CategorySummary {
  _id?: string;
  name: string;
  slug: string;
  tagline?: string;
  description?: string;
  productCount: number;
  image: string;
  isActive?: boolean;
  subCategories: { name: string; slug: string; count: number }[];
}

export async function getCategoryTree(includeEmpty = false): Promise<CategorySummary[]> {
  if (!isDatabaseConfigured()) return [];

  await connectToDatabase();
  const [categoryDocs, rows] = await Promise.all([
    Category.find({ isActive: true }).sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: { category: "$category", subCategory: "$subCategory" },
          count: { $sum: 1 },
          sampleImage: { $first: { $arrayElemAt: ["$images", 0] } },
        },
      },
      { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
    ]),
  ]);

  const map = new Map<string, CategorySummary>();

  for (const catDoc of categoryDocs) {
    map.set(catDoc.name.toLowerCase(), {
      _id: catDoc._id.toString(),
      name: catDoc.name,
      slug: catDoc.slug || slugify(catDoc.name),
      tagline: catDoc.tagline || "",
      description: catDoc.description || "",
      productCount: 0,
      image: catDoc.image || "/images/product-placeholder.svg",
      isActive: catDoc.isActive,
      subCategories: (catDoc.subCategories || []).map((sub) => ({
        name: sub,
        slug: slugify(sub),
        count: 0,
      })),
    });
  }

  for (const row of rows) {
    const catName = String(row._id.category);
    const subName = String(row._id.subCategory);
    const key = catName.toLowerCase();

    if (!map.has(key)) {
      map.set(key, {
        name: catName,
        slug: slugify(catName),
        productCount: 0,
        image: String(row.sampleImage || "/images/product-placeholder.svg"),
        subCategories: [],
      });
    }

    const entry = map.get(key)!;
    entry.productCount += Number(row.count);
    const existingSub = entry.subCategories.find(
      (s) => s.name.toLowerCase() === subName.toLowerCase()
    );
    if (existingSub) {
      existingSub.count += Number(row.count);
    } else {
      entry.subCategories.push({
        name: subName,
        slug: slugify(subName),
        count: Number(row.count),
      });
    }
  }

  const list = Array.from(map.values());
  return includeEmpty ? list : list.filter((c) => c.productCount > 0 || categoryDocs.length > 0);
}

export async function getHomeShowcaseData() {
  if (!isDatabaseConfigured()) {
    return {
      featured: [] as ProductDTO[],
      newArrivals: [] as ProductDTO[],
      bestSellers: [] as ProductDTO[],
      categories: [] as CategorySummary[],
    };
  }

  await connectToDatabase();

  const [featuredDocs, newArrivalDocs, bestSellerDocs, categories] = await Promise.all([
    Product.find({ isActive: true, isFeatured: true })
      .select(CARD_FIELDS_PROJECTION)
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Product.find({ isActive: true, isNewArrival: true })
      .select(`${CARD_FIELDS_PROJECTION} description`)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Product.find({ isActive: true })
      .select(CARD_FIELDS_PROJECTION)
      .sort({ isBestSeller: -1, salesCount: -1, rating: -1 })
      .limit(4)
      .lean(),
    getCategoryTree(),
  ]);

  const fallbackNew =
    newArrivalDocs.length > 0
      ? newArrivalDocs
      : await Product.find({ isActive: true })
          .select(`${CARD_FIELDS_PROJECTION} description`)
          .sort({ createdAt: -1 })
          .limit(5)
          .lean();

  const fallbackFeatured =
    featuredDocs.length > 0 ? featuredDocs : fallbackNew.slice(0, 4);

  return {
    featured: fallbackFeatured.map((d) =>
      serializeProduct(d as unknown as Record<string, unknown>)
    ),
    newArrivals: fallbackNew.map((d) =>
      serializeProduct(d as unknown as Record<string, unknown>)
    ),
    bestSellers: bestSellerDocs.map((d) =>
      serializeProduct(d as unknown as Record<string, unknown>)
    ),
    categories,
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!isDatabaseConfigured()) return null;
  await connectToDatabase();

  const baseFilter = includeInactive ? {} : { isActive: true };
  let doc = null;

  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Product.findOne({ _id: idOrSlug, ...baseFilter }).lean();
  }
  if (!doc) {
    doc = await Product.findOne({ slug: idOrSlug.toLowerCase(), ...baseFilter }).lean();
  }

  return doc ? serializeProduct(doc as unknown as Record<string, unknown>) : null;
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  if (!isDatabaseConfigured()) return [];
  await connectToDatabase();

  const docs = await Product.find({
    isActive: true,
    _id: { $ne: product._id },
    $or: [{ subCategory: product.subCategory }, { category: product.category }],
  })
    .select(CARD_FIELDS_PROJECTION)
    .sort({ rating: -1, salesCount: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d as unknown as Record<string, unknown>));
}

async function generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name) || "product";
  let candidate = base;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Product.findOne(query).select("_id").lean();
    if (!existing) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function createProductService(input: ProductFormInput): Promise<ProductDTO> {
  await connectToDatabase();
  const slug = await generateUniqueSlug(input.name);
  const created = await Product.create({
    ...input,
    originalPrice:
      input.originalPrice && input.originalPrice >= input.price
        ? input.originalPrice
        : input.price,
    slug,
    variants: input.variants ?? [],
    specs: input.specs ?? [],
  });
  return serializeProduct(created);
}

export async function updateProductService(
  id: string,
  input: ProductUpdateInput
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) return null;

  if (input.name && input.name !== existing.name) {
    existing.slug = await generateUniqueSlug(input.name, id);
  }

  Object.assign(existing, input);
  await existing.save();

  return serializeProduct(existing);
}

export async function deleteOrSoftDeleteProductService(id: string): Promise<{
  found: boolean;
  softDeleted: boolean;
}> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { found: false, softDeleted: false };
  }

  await connectToDatabase();
  const product = await Product.findById(id);
  if (!product) {
    return { found: false, softDeleted: false };
  }

  const hasOrders = await Order.exists({ "items.product": product._id });
  if (hasOrders) {
    product.isActive = false;
    await product.save();
    return { found: true, softDeleted: true };
  }

  await Promise.all([
    Product.findByIdAndDelete(product._id),
    Review.deleteMany({ product: product._id }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
  ]);

  return { found: true, softDeleted: false };
}
