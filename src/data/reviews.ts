export interface LuxoraReview {
  id: string;
  productId: string;
  productName: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export const LUXORA_REVIEWS: LuxoraReview[] = [
  {
    id: "rev-01",
    productId: "lux-elec-01",
    productName: "BeoSound Studio ANC Wireless Headphones",
    authorName: "Ananya Mehta",
    rating: 5,
    title: "Reference clarity & effortless comfort",
    comment:
      "The anodized aluminum yoke feels sculptural in hand, and the noise cancellation completely silences flight cabin hum without ear pressure.",
    createdAt: "2026-12-04",
    verifiedPurchase: true,
  },
  {
    id: "rev-02",
    productId: "lux-elec-01",
    productName: "BeoSound Studio ANC Wireless Headphones",
    authorName: "Rohan Kapoor",
    rating: 5,
    title: "Warm Mist finish is stunning",
    comment:
      "Multipoint pairing between my MacBook and phone works seamlessly. Battery lasted nearly two workweeks on one charge.",
    createdAt: "2026-11-28",
    verifiedPurchase: true,
  },
  {
    id: "rev-03",
    productId: "lux-fash-01",
    productName: "Atelier Double-Faced Wool Overcoat",
    authorName: "Diya Nair",
    rating: 5,
    title: "Drapes like bespoke tailoring",
    comment:
      "The double-faced merino has zero bulk yet keeps evening chill out effortlessly. Oatmeal tone pairs with everything.",
    createdAt: "2026-12-01",
    verifiedPurchase: true,
  },
  {
    id: "rev-04",
    productId: "lux-acc-01",
    productName: "Nordic Chronograph 40mm Dress Watch",
    authorName: "Kabir Malhotra",
    rating: 5,
    title: "Minimalist proportions done right",
    comment:
      "At 8.5mm thin it slips cleanly under a cuff. The sapphire dome catches light subtly without glare.",
    createdAt: "2026-12-06",
    verifiedPurchase: true,
  },
  {
    id: "rev-05",
    productId: "lux-home-01",
    productName: "Alba Architectural Brass Table Lamp",
    authorName: "Meera Joshi",
    rating: 5,
    title: "Transforms evening ambiance",
    comment:
      "The rotary brass dimmer goes all the way down to a candle-like glow. Looks like an art object even when switched off.",
    createdAt: "2026-11-25",
    verifiedPurchase: true,
  },
  {
    id: "rev-06",
    productId: "lux-beau-01",
    productName: "Botanica Cellular Barrier Renewal Serum",
    authorName: "Sanya Verma",
    rating: 5,
    title: "Zero irritation, visible glow",
    comment:
      "Absorbs cleanly under sunscreen with no stickiness. My skin barrier calmed down within ten days.",
    createdAt: "2026-12-02",
    verifiedPurchase: true,
  },
];
