import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

import { LUXORA_CATEGORIES } from "../src/data/categories";
import { LUXORA_PRODUCTS } from "../src/data/products";
import { LUXORA_REVIEWS } from "../src/data/reviews";
import { connectToDatabase } from "../src/lib/mongodb";
import { slugify } from "../src/lib/services/product.service";
import Category from "../src/models/Category";
import Order from "../src/models/Order";
import Product from "../src/models/Product";
import RevenueEntry from "../src/models/RevenueEntry";
import Review from "../src/models/Review";
import User from "../src/models/User";

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error("Error: MONGODB_URI is missing in environment variables (.env.local).");
    process.exit(1);
  }

  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "LUXORA Admin";
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword) {
    console.error(
      "Error: SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in .env.local."
    );
    process.exit(1);
  }

  await connectToDatabase();
  console.log("Connected to MongoDB Atlas.");

  // 1. Seed initial ADMIN account idempotently
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log(`Created initial admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists (${adminEmail}). Skipping creation.`);
  }

  // 2. Seed a demo customer account idempotently for initial verified reviews
  const demoCustomerEmail = "ananya.mehta@luxora.studio";
  let demoCustomer = await User.findOne({ email: demoCustomerEmail });
  if (!demoCustomer) {
    const hashedCustomerPassword = await bcrypt.hash("CustomerDemo123!", 12);
    demoCustomer = await User.create({
      name: "Ananya Mehta",
      email: demoCustomerEmail,
      password: hashedCustomerPassword,
      role: "USER",
    });
    console.log(`Created sample customer user: ${demoCustomerEmail}`);
  }

  // 3. Seed 6 LUXORA categories idempotently
  let catInserted = 0;
  for (const cat of LUXORA_CATEGORIES) {
    const existingCat = await Category.findOne({
      $or: [{ slug: cat.slug }, { name: cat.name }],
    });
    if (!existingCat) {
      await Category.create({
        name: cat.name,
        slug: cat.slug,
        tagline: cat.tagline,
        description: cat.description,
        image: cat.image,
        subCategories: cat.subCategories,
        isActive: true,
      });
      catInserted += 1;
    }
  }
  console.log(`Categories seeded. Newly inserted: ${catInserted}`);

  // 4. Seed 36 LUXORA products idempotently
  let insertedCount = 0;
  let skippedCount = 0;
  const legacyIdToMongoProduct = new Map<string, mongoose.Types.ObjectId>();

  for (const item of LUXORA_PRODUCTS) {
    const slug = slugify(item.name);
    const existing = await Product.findOne({
      $or: [{ slug }, { name: item.name }],
    });

    if (existing) {
      legacyIdToMongoProduct.set(item.id, existing._id);
      skippedCount += 1;
      continue;
    }

    const created = await Product.create({
      name: item.name,
      slug,
      description: item.description,
      price: item.price,
      originalPrice: item.originalPrice,
      stock: item.stock,
      category: item.category,
      subCategory: item.subCategory,
      brand: item.brand,
      images: item.images,
      variants: item.variants ?? [],
      specs: item.specs ?? [],
      rating: item.rating,
      numReviews: item.numReviews,
      isActive: item.isActive,
      isFeatured: item.isFeatured,
      isNewArrival: item.isNewArrival,
      isBestSeller: Boolean(item.isBestSeller),
      salesCount: item.isBestSeller ? 45 : item.isFeatured ? 22 : 8,
    });
    legacyIdToMongoProduct.set(item.id, created._id);
    insertedCount += 1;
  }

  console.log(
    `LUXORA catalog seed complete. Inserted: ${insertedCount}, Skipped existing: ${skippedCount}.`
  );

  // 5. Seed initial sample delivered order + verified reviews only if no orders exist yet
  const existingOrdersCount = await Order.countDocuments({});
  if (existingOrdersCount === 0 && demoCustomer) {
    const featuredProductIds = Array.from(legacyIdToMongoProduct.values()).slice(0, 3);
    const sampleProducts = await Product.find({ _id: { $in: featuredProductIds } }).lean();

    if (sampleProducts.length > 0) {
      const orderItems = sampleProducts.map((p) => ({
        product: p._id,
        name: p.name,
        image: p.images[0],
        price: p.price,
        variant: p.variants?.[0]?.label ?? "",
        quantity: 1,
      }));
      const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);

      const deliveredOrder = await Order.create({
        orderNumber: "LUX-20261201-SEED01",
        user: demoCustomer._id,
        items: orderItems,
        shippingAddress: {
          fullName: "Ananya Mehta",
          phone: "9876543210",
          address: "14 Marine Drive, Churchgate",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400020",
        },
        subtotal,
        shippingFee: 0,
        total: subtotal,
        paymentMethod: "COD",
        status: "DELIVERED",
        deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        statusHistory: [
          {
            status: "PENDING",
            reason: "Order placed via Cash on Delivery",
            updatedBy: demoCustomer._id,
            actorRole: "USER",
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          },
          {
            status: "CONFIRMED",
            reason: "Confirmed by studio",
            updatedBy: adminUser._id,
            actorRole: "ADMIN",
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
          {
            status: "DELIVERED",
            reason: "Delivered to customer",
            updatedBy: adminUser._id,
            actorRole: "ADMIN",
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ],
      });

      await RevenueEntry.updateOne(
        { order: deliveredOrder._id, type: "SALE" },
        {
          $setOnInsert: {
            order: deliveredOrder._id,
            type: "SALE",
            amount: subtotal,
            createdAt: deliveredOrder.deliveredAt ?? new Date(),
          },
        },
        { upsert: true }
      );

      for (const rev of LUXORA_REVIEWS) {
        const mongoProdId = legacyIdToMongoProduct.get(rev.productId);
        if (!mongoProdId) continue;
        await Review.updateOne(
          { product: mongoProdId, user: demoCustomer._id },
          {
            $setOnInsert: {
              product: mongoProdId,
              user: demoCustomer._id,
              rating: rev.rating,
              comment: `${rev.title} — ${rev.comment}`,
              verifiedPurchase: true,
            },
          },
          { upsert: true }
        );
      }

      console.log("Seeded initial delivered sample order, RevenueEntry, and verified reviews.");
    }
  }

  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}

seed().catch(async (error) => {
  console.error("Seed script failed:", error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
