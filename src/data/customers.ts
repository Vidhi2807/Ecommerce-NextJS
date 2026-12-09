export interface LuxoraCustomer {
  id: string;
  name: string;
  email: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  joinedAt: string;
  tier: "VIP" | "Regular" | "New";
}

export const LUXORA_CUSTOMERS: LuxoraCustomer[] = [
  {
    id: "cust-01",
    name: "Ananya Mehta",
    email: "ananya.mehta@example.com",
    city: "Mumbai",
    totalOrders: 9,
    totalSpent: 74250,
    joinedAt: "2026-03-14",
    tier: "VIP",
  },
  {
    id: "cust-02",
    name: "Rohan Kapoor",
    email: "rohan.k@example.com",
    city: "Bengaluru",
    totalOrders: 6,
    totalSpent: 51900,
    joinedAt: "2026-05-02",
    tier: "VIP",
  },
  {
    id: "cust-03",
    name: "Diya Nair",
    email: "diya.nair@example.com",
    city: "New Delhi",
    totalOrders: 4,
    totalSpent: 28490,
    joinedAt: "2026-07-19",
    tier: "Regular",
  },
  {
    id: "cust-04",
    name: "Kabir Malhotra",
    email: "kabir.m@example.com",
    city: "Pune",
    totalOrders: 5,
    totalSpent: 39800,
    joinedAt: "2026-06-11",
    tier: "VIP",
  },
  {
    id: "cust-05",
    name: "Meera Joshi",
    email: "meera.joshi@example.com",
    city: "Hyderabad",
    totalOrders: 3,
    totalSpent: 22190,
    joinedAt: "2026-08-27",
    tier: "Regular",
  },
  {
    id: "cust-06",
    name: "Sanya Verma",
    email: "sanya.v@example.com",
    city: "Ahmedabad",
    totalOrders: 1,
    totalSpent: 6899,
    joinedAt: "2026-11-29",
    tier: "New",
  },
];
