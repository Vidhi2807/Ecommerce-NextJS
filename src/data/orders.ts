export type DemoOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED";

export interface LuxoraOrderItem {
  productId: string;
  name: string;
  image: string;
  variant: string;
  quantity: number;
  price: number;
}

export interface LuxoraOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  city: string;
  date: string;
  amount: number;
  paymentMethod: "COD";
  status: DemoOrderStatus;
  items: LuxoraOrderItem[];
}

export const LUXORA_ORDERS: LuxoraOrder[] = [
  {
    id: "ord-101",
    orderNumber: "LUX-260812",
    customerName: "Ananya Mehta",
    customerEmail: "ananya.mehta@example.com",
    city: "Mumbai, MH",
    date: "2026-12-08",
    amount: 18999,
    paymentMethod: "COD",
    status: "PENDING",
    items: [
      {
        productId: "lux-elec-01",
        name: "BeoSound Studio ANC Wireless Headphones",
        image:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
        variant: "Matte Onyx",
        quantity: 1,
        price: 18999,
      },
    ],
  },
  {
    id: "ord-102",
    orderNumber: "LUX-260811",
    customerName: "Rohan Kapoor",
    customerEmail: "rohan.k@example.com",
    city: "Bengaluru, KA",
    date: "2026-12-08",
    amount: 12499,
    paymentMethod: "COD",
    status: "CONFIRMED",
    items: [
      {
        productId: "lux-fash-01",
        name: "Atelier Double-Faced Wool Overcoat",
        image:
          "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=400&q=80",
        variant: "Oatmeal / M",
        quantity: 1,
        price: 12499,
      },
    ],
  },
  {
    id: "ord-103",
    orderNumber: "LUX-260809",
    customerName: "Diya Nair",
    customerEmail: "diya.nair@example.com",
    city: "New Delhi, DL",
    date: "2026-12-07",
    amount: 9198,
    paymentMethod: "COD",
    status: "SHIPPED",
    items: [
      {
        productId: "lux-home-01",
        name: "Alba Architectural Brass Table Lamp",
        image:
          "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80",
        variant: "Warm Ivory / Brass",
        quantity: 1,
        price: 6499,
      },
      {
        productId: "lux-beau-01",
        name: "Botanica Cellular Barrier Renewal Serum",
        image:
          "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80",
        variant: "30ml Dropper",
        quantity: 1,
        price: 2699,
      },
    ],
  },
  {
    id: "ord-104",
    orderNumber: "LUX-260804",
    customerName: "Kabir Malhotra",
    customerEmail: "kabir.m@example.com",
    city: "Pune, MH",
    date: "2026-12-06",
    amount: 9499,
    paymentMethod: "COD",
    status: "DELIVERED",
    items: [
      {
        productId: "lux-acc-01",
        name: "Nordic Chronograph 40mm Dress Watch",
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
        variant: "Silver Dial / Tan Suede",
        quantity: 1,
        price: 9499,
      },
    ],
  },
  {
    id: "ord-105",
    orderNumber: "LUX-260799",
    customerName: "Meera Joshi",
    customerEmail: "meera.joshi@example.com",
    city: "Hyderabad, TS",
    date: "2026-12-05",
    amount: 14499,
    paymentMethod: "COD",
    status: "DELIVERED",
    items: [
      {
        productId: "lux-elec-02",
        name: "Aether Minimalist Hybrid Smartwatch",
        image:
          "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=400&q=80",
        variant: "42mm Brushed Titanium",
        quantity: 1,
        price: 14499,
      },
    ],
  },
  {
    id: "ord-106",
    orderNumber: "LUX-260792",
    customerName: "Vikramaditya Rao",
    customerEmail: "vikram.rao@example.com",
    city: "Chennai, TN",
    date: "2026-12-04",
    amount: 5799,
    paymentMethod: "COD",
    status: "RETURN_REQUESTED",
    items: [
      {
        productId: "lux-home-03",
        name: "Stagg PID Precision Gooseneck Kettle",
        image:
          "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80",
        variant: "Matte Black / Walnut",
        quantity: 1,
        price: 5799,
      },
    ],
  },
  {
    id: "ord-107",
    orderNumber: "LUX-260785",
    customerName: "Sanya Verma",
    customerEmail: "sanya.v@example.com",
    city: "Ahmedabad, GJ",
    date: "2026-12-03",
    amount: 6899,
    paymentMethod: "COD",
    status: "PENDING",
    items: [
      {
        productId: "lux-fash-02",
        name: "Verona Full-Grain Leather Court Sneakers",
        image:
          "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80",
        variant: "Chalk White / UK 8",
        quantity: 1,
        price: 6899,
      },
    ],
  },
  {
    id: "ord-108",
    orderNumber: "LUX-260771",
    customerName: "Arjun Deshmukh",
    customerEmail: "arjun.d@example.com",
    city: "Jaipur, RJ",
    date: "2026-12-01",
    amount: 5499,
    paymentMethod: "COD",
    status: "CANCELLED",
    items: [
      {
        productId: "lux-beau-02",
        name: "Santal & Smoked Vetiver Eau de Parfum",
        image:
          "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80",
        variant: "50ml Extrait",
        quantity: 1,
        price: 5499,
      },
    ],
  },
];
