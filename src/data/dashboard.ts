export interface RevenueSeriesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export const LUXORA_DASHBOARD_METRICS = {
  totalRevenue: 1482500,
  revenueGrowth: "+18.4%",
  totalOrders: 342,
  ordersGrowth: "+12.1%",
  totalCustomers: 218,
  customersGrowth: "+9.6%",
  conversionRate: "4.8%",
};

export const LUXORA_SALES_SERIES: RevenueSeriesPoint[] = [
  { label: "Jul", revenue: 168000, orders: 39 },
  { label: "Aug", revenue: 194500, orders: 44 },
  { label: "Sep", revenue: 212000, orders: 49 },
  { label: "Oct", revenue: 268400, orders: 62 },
  { label: "Nov", revenue: 304200, orders: 71 },
  { label: "Dec", revenue: 335400, orders: 77 },
];

export const LUXORA_CATEGORY_SHARE = [
  { name: "Electronics", share: 34, revenue: 504050 },
  { name: "Fashion", share: 26, revenue: 385450 },
  { name: "Accessories", share: 17, revenue: 252025 },
  { name: "Home & Living", share: 12, revenue: 177900 },
  { name: "Beauty & Lifestyle", share: 11, revenue: 163075 },
];
