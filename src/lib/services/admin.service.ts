import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import Category from "@/models/Category";
import ContactMessage from "@/models/ContactMessage";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import Review from "@/models/Review";
import User from "@/models/User";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export const LOW_STOCK_THRESHOLD = 10;

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lte: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  return result.length > 0 ? Math.round(Number(result[0].total) * 100) / 100 : 0;
}

export async function getAdminDashboardStatsService() {
  if (!isDatabaseConfigured()) {
    return {
      orders: {
        total: 0,
        pending: 0,
        confirmed: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
        rejected: 0,
        pendingReturns: 0,
      },
      catalog: {
        totalProducts: 0,
        activeProducts: 0,
        totalCategories: 0,
        totalCustomers: 0,
        lowStockCount: 0,
        lowStockProducts: [],
        topSellingProducts: [],
      },
      revenue: {
        today: 0,
        yesterday: 0,
        thisWeek: 0,
        lastWeek: 0,
        allTimeNet: 0,
        monthlySeries: [] as { label: string; revenue: number }[],
      },
      messages: {
        total: 0,
        unread: 0,
        recent: [] as {
          _id: string;
          name: string;
          email: string;
          topic: string;
          message: string;
          status: string;
          createdAt: string;
        }[],
      },
      recentCustomers: [] as {
        _id: string;
        name: string;
        email: string;
        createdAt: string;
      }[],
      recentOrders: [],
    };
  }

  await connectToDatabase();

  const ranges = getRevenueDateRanges();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    statusCountsRaw,
    totalProducts,
    activeProducts,
    totalCategories,
    totalCustomers,
    lowStockDocs,
    topSellingDocs,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    allTimeRevenueRaw,
    monthlyRaw,
    recentOrdersRaw,
    recentCustomersRaw,
    totalMessages,
    unreadMessages,
    recentMessagesRaw,
  ] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    Product.countDocuments({}),
    Product.countDocuments({ isActive: true }),
    Category.countDocuments({}),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: LOW_STOCK_THRESHOLD } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true })
      .sort({ salesCount: -1, rating: -1 })
      .limit(5)
      .lean(),
    sumRevenueInRange(ranges.todayStart, ranges.todayEnd),
    sumRevenueInRange(ranges.yesterdayStart, ranges.yesterdayEnd),
    sumRevenueInRange(ranges.thisWeekStart, ranges.thisWeekEnd),
    sumRevenueInRange(ranges.lastWeekStart, ranges.lastWeekEnd),
    RevenueEntry.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]),
    RevenueEntry.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    User.find({ role: "USER" })
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    ContactMessage.countDocuments({}),
    ContactMessage.countDocuments({ status: "NEW" }),
    ContactMessage.find({}).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const statusMap = new Map<string, number>(
    statusCountsRaw.map((row: { _id: string; count: number }) => [row._id, Number(row.count)])
  );

  const totalOrders = Array.from(statusMap.values()).reduce((sum, n) => sum + n, 0);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyMap = new Map<string, number>();
  for (const row of monthlyRaw) {
    const key = `${row._id.year}-${row._id.month}`;
    monthlyMap.set(key, Math.max(0, Math.round(Number(row.revenue) * 100) / 100));
  }

  const monthlySeries: { label: string; revenue: number }[] = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth() + 1}`;
    monthlySeries.push({
      label: monthNames[cursor.getMonth()],
      revenue: monthlyMap.get(key) ?? 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return {
    orders: {
      total: totalOrders,
      pending: statusMap.get("PENDING") ?? 0,
      confirmed: statusMap.get("CONFIRMED") ?? 0,
      shipped: statusMap.get("SHIPPED") ?? 0,
      delivered: statusMap.get("DELIVERED") ?? 0,
      cancelled: statusMap.get("CANCELLED") ?? 0,
      rejected: statusMap.get("REJECTED") ?? 0,
      pendingReturns: statusMap.get("RETURN_REQUESTED") ?? 0,
    },
    catalog: {
      totalProducts,
      activeProducts,
      totalCategories,
      totalCustomers,
      lowStockCount: lowStockDocs.length,
      lowStockProducts: lowStockDocs.map((p) =>
        serializeProduct(p as unknown as Record<string, unknown>)
      ),
      topSellingProducts: topSellingDocs.map((p) =>
        serializeProduct(p as unknown as Record<string, unknown>)
      ),
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      allTimeNet:
        allTimeRevenueRaw.length > 0
          ? Math.round(Number(allTimeRevenueRaw[0].total) * 100) / 100
          : 0,
      monthlySeries,
    },
    messages: {
      total: totalMessages,
      unread: unreadMessages,
      recent: recentMessagesRaw.map((m) => ({
        _id: m._id.toString(),
        name: m.name,
        email: m.email,
        topic: m.topic,
        message: m.message,
        status: m.status,
        createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : new Date().toISOString(),
      })),
    },
    recentCustomers: recentCustomersRaw.map((c) => ({
      _id: c._id.toString(),
      name: c.name,
      email: c.email,
      createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
    })),
    recentOrders: recentOrdersRaw.map((o) =>
      serializeOrder(o as unknown as Record<string, unknown>)
    ),
  };
}

export interface AdminCustomerSummary {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  recentOrders: {
    _id: string;
    orderNumber: string;
    status: string;
    total: number;
    createdAt: string;
  }[];
}

export async function listAdminCustomersService(search?: string): Promise<AdminCustomerSummary[]> {
  if (!isDatabaseConfigured()) return [];
  await connectToDatabase();

  const userQuery: Record<string, unknown> = { role: "USER" };
  if (search?.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    userQuery.$or = [{ name: regex }, { email: regex }];
  }

  const [users, orders] = await Promise.all([
    User.find(userQuery).select("name email createdAt").sort({ createdAt: -1 }).lean(),
    Order.find({})
      .select("user orderNumber status total createdAt")
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const ordersByUser = new Map<
    string,
    {
      _id: string;
      orderNumber: string;
      status: string;
      total: number;
      createdAt: string;
    }[]
  >();

  for (const ord of orders) {
    const uid = ord.user.toString();
    const list = ordersByUser.get(uid) ?? [];
    list.push({
      _id: ord._id.toString(),
      orderNumber: ord.orderNumber,
      status: ord.status,
      total: ord.total,
      createdAt: ord.createdAt ? new Date(ord.createdAt).toISOString() : new Date().toISOString(),
    });
    ordersByUser.set(uid, list);
  }

  return users.map((u) => {
    const uid = u._id.toString();
    const userOrders = ordersByUser.get(uid) ?? [];
    const totalSpent = userOrders
      .filter((o) => o.status !== "CANCELLED" && o.status !== "REJECTED")
      .reduce((sum, o) => sum + o.total, 0);

    return {
      _id: uid,
      name: u.name,
      email: u.email,
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
      orderCount: userOrders.length,
      totalSpent,
      recentOrders: userOrders.slice(0, 5),
    };
  });
}

export interface AdminReviewItem {
  _id: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  product: {
    _id: string;
    name: string;
    slug: string;
  } | null;
  user: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

export async function listAdminReviewsService(): Promise<AdminReviewItem[]> {
  if (!isDatabaseConfigured()) return [];
  await connectToDatabase();

  const docs = await Review.find({})
    .populate("product", "name slug")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return docs.map((d) => {
    const prod = d.product as unknown as { _id: unknown; name: string; slug: string } | null;
    const usr = d.user as unknown as { _id: unknown; name: string; email: string } | null;
    return {
      _id: d._id.toString(),
      rating: d.rating,
      comment: d.comment,
      verifiedPurchase: d.verifiedPurchase,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
      product: prod ? { _id: String(prod._id), name: prod.name, slug: prod.slug } : null,
      user: usr ? { _id: String(usr._id), name: usr.name, email: usr.email } : null,
    };
  });
}

export interface AdminContactMessageItem {
  _id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: "NEW" | "READ" | "RESOLVED";
  createdAt: string;
}

export async function listContactMessagesService(statusFilter?: string): Promise<AdminContactMessageItem[]> {
  if (!isDatabaseConfigured()) return [];
  await connectToDatabase();

  const query: Record<string, unknown> = {};
  if (statusFilter && statusFilter !== "ALL") {
    query.status = statusFilter;
  }

  const docs = await ContactMessage.find(query).sort({ createdAt: -1 }).limit(100).lean();
  return docs.map((m) => ({
    _id: m._id.toString(),
    name: m.name,
    email: m.email,
    topic: m.topic,
    message: m.message,
    status: m.status,
    createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : new Date().toISOString(),
  }));
}

export async function listAllCategoriesService() {
  if (!isDatabaseConfigured()) return [];
  await connectToDatabase();
  const docs = await Category.find({}).sort({ name: 1 }).lean();
  return docs.map((c) => ({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    tagline: c.tagline || "",
    description: c.description || "",
    image: c.image || "/images/product-placeholder.svg",
    subCategories: c.subCategories || [],
    isActive: c.isActive,
  }));
}
