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
      "Architectural outerwear, breathable linen tailoring, and minimalist footwear crafted for effortless dressing.",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Outerwear", "Footwear", "Tailoring", "Knitwear"],
  },
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    tagline: "Precision acoustic & tactile tech",
    description:
      "Acoustic engineering, mechanical craftsmanship, and minimalist desk hardware built to elevate focus.",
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
      "Full-grain leather carry, Swiss-inspired timepieces, and acetate eyewear with quiet permanence.",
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
      "Hand-thrown stoneware ceramics, ambient lighting, and artisanal pour-over objects for serene interiors.",
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Lighting", "Ceramics", "Coffee & Bar", "Textiles"],
  },
  {
    id: "cat-beauty",
    name: "Beauty",
    slug: "beauty",
    tagline: "Botanical rituals & fine perfumery",
    description:
      "Cold-pressed botanical serums, small-batch extrait fragrances, and restorative skincare essentials.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Skincare", "Fragrance", "Body Care", "Grooming"],
  },
  {
    id: "cat-lifestyle",
    name: "Lifestyle",
    slug: "lifestyle",
    tagline: "Mindful movement & everyday carry",
    description:
      "Japanese stationery, insulated travel vessels, and tactile studio tools for deliberate daily living.",
    image:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85",
    subCategories: ["Stationery", "Hydration", "Wellness", "Travel"],
  },
];
