export interface LuxoraCategory {
  id: string;
  name: "Fashion" | "Electronics" | "Accessories" | "Home & Living" | "Beauty" | "Lifestyle";
  slug: string;
  tagline: string;
  description: string;
  image: string;
  subCategories: string[];
}

export const LUXORA_CATEGORIES: LuxoraCategory[] = [
  {
    id: "cat-fashion",
    name: "Fashion",
    slug: "fashion",
    tagline: "Tailored silhouettes in organic textures",
    description:
      "Oversized cotton shirts, breathable linen tees, classic denim, elegant dresses, and minimalist leather sneakers.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Shirts & Tops", "Outerwear", "Dresses", "Footwear"],
  },
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    tagline: "Precision acoustic & tactile tech",
    description:
      "Active noise-cancelling headphones, AMOLED smartwatches, portable speakers, mechanical keyboards, and wireless desk gear.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Audio", "Wearables", "Workstation", "Charging"],
  },
  {
    id: "cat-accessories",
    name: "Accessories",
    slug: "accessories",
    tagline: "Objects designed to age gracefully",
    description:
      "Full-grain leather wallets, polarized acetate sunglasses, minimalist watches, and everyday structured handbags.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Timepieces", "Bags", "Eyewear", "Small Leather Goods"],
  },
  {
    id: "cat-home-living",
    name: "Home & Living",
    slug: "home-living",
    tagline: "Warm sculptural calm for modern spaces",
    description:
      "Hand-thrown ceramic vases, architectural table lamps, tactile cushions, organic cotton bedsheets, and pour-over kettles.",
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Lighting", "Ceramics", "Bedding & Textiles", "Coffee & Bar"],
  },
  {
    id: "cat-beauty",
    name: "Beauty",
    slug: "beauty",
    tagline: "Botanical rituals & fine perfumery",
    description:
      "Complete skincare sets, cellular barrier serums, daily moisturizers, beauty essentials kits, and small-batch parfum.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Skincare", "Kits & Sets", "Fragrance", "Body Care"],
  },
  {
    id: "cat-lifestyle",
    name: "Lifestyle",
    slug: "lifestyle",
    tagline: "Mindful movement & everyday carry",
    description:
      "Weatherproof travel backpacks, insulated bottles, natural cork yoga mats, architectural desk organizers, and stationery.",
    image:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Travel", "Hydration", "Wellness", "Workspace"],
  },
];
