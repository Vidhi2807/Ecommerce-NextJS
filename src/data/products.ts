import type { LuxoraCategory } from "./categories";

export interface LuxoraVariant {
  label: string;
  colorHex?: string;
  stock: number;
}

export interface LuxoraSpec {
  label: string;
  value: string;
}

export interface LuxoraProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: LuxoraCategory["name"];
  subCategory: string;
  brand: string;
  images: string[];
  rating: number;
  numReviews: number;
  stock: number;
  variants: LuxoraVariant[];
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller?: boolean;
  specs: LuxoraSpec[];
}

export const LUXORA_PRODUCTS: LuxoraProduct[] = [
  // ================= FASHION (4) =================
  {
    id: "lux-fash-01",
    name: "Atelier Double-Faced Wool Overcoat",
    description:
      "Cut in a relaxed drape from 100% Australian merino wool, this unlined double-faced overcoat delivers architectural structure with featherlight warmth.",
    price: 12499,
    originalPrice: 15999,
    category: "Fashion",
    subCategory: "Outerwear",
    brand: "Atelier Nord",
    images: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 48,
    stock: 18,
    variants: [
      { label: "Oatmeal / S", colorHex: "#DDD6C7", stock: 6 },
      { label: "Oatmeal / M", colorHex: "#DDD6C7", stock: 7 },
      { label: "Charcoal / L", colorHex: "#262626", stock: 5 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Material", value: "100% Double-Faced Merino Wool" },
      { label: "Fit", value: "Relaxed Tailored" },
      { label: "Care", value: "Dry Clean Only" },
    ],
  },
  {
    id: "lux-fash-02",
    name: "Verona Full-Grain Leather Court Sneakers",
    description:
      "Hand-stitched in small batches with supple Italian calfskin uppers, natural cork footbeds, and tonal Margom cupsoles.",
    price: 6899,
    originalPrice: 8999,
    category: "Fashion",
    subCategory: "Footwear",
    brand: "Maison Sol",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 92,
    stock: 26,
    variants: [
      { label: "Chalk White / UK 8", colorHex: "#F5F5F4", stock: 10 },
      { label: "Chalk White / UK 9", colorHex: "#F5F5F4", stock: 9 },
      { label: "Espresso / UK 10", colorHex: "#4A3728", stock: 7 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    specs: [
      { label: "Upper", value: "Full-Grain Calfskin Leather" },
      { label: "Outsole", value: "Stitched Natural Rubber" },
      { label: "Lining", value: "Breathable Vegetable-Tanned Leather" },
    ],
  },
  {
    id: "lux-fash-03",
    name: "Kyoto Pleated Belgian Linen Trousers",
    description:
      "Wide-leg tailored trousers woven from heavyweight Belgian flax linen with deep front pleats and horn button closures.",
    price: 4499,
    originalPrice: 5799,
    category: "Fashion",
    subCategory: "Tailoring",
    brand: "Atelier Nord",
    images: [
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.7,
    numReviews: 34,
    stock: 21,
    variants: [
      { label: "Warm Sand / 30", colorHex: "#D6CBB8", stock: 8 },
      { label: "Warm Sand / 32", colorHex: "#D6CBB8", stock: 7 },
      { label: "Obsidian / 34", colorHex: "#171717", stock: 6 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    specs: [
      { label: "Fabric", value: "240gsm 100% Belgian Linen" },
      { label: "Waist", value: "Mid-Rise with Side Adjusters" },
      { label: "Origin", value: "Crafted in Jaipur" },
    ],
  },
  {
    id: "lux-fash-04",
    name: "Cashmere Ribbed Fisherman Crewneck",
    description:
      "Knitted from 12-gauge Grade-A Mongolian cashmere in an understated fisherman rib for rich texture and breathable softness.",
    price: 7999,
    originalPrice: 9999,
    category: "Fashion",
    subCategory: "Knitwear",
    brand: "Knit & Loom",
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 61,
    stock: 9,
    variants: [
      { label: "Ivory / M", colorHex: "#F5F2EB", stock: 5 },
      { label: "Terracotta / L", colorHex: "#C65D3B", stock: 4 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    specs: [
      { label: "Yarn", value: "100% Grade-A Cashmere" },
      { label: "Weight", value: "380g Mid-Heavy Knit" },
      { label: "Gauge", value: "12-Gauge Fisherman Rib" },
    ],
  },

  // ================= ELECTRONICS (4) =================
  {
    id: "lux-elec-01",
    name: "BeoSound Studio ANC Wireless Headphones",
    description:
      "Milled anodized aluminum earcups paired with lambskin memory cushions and custom 40mm beryllium drivers for studio-accurate spatial clarity.",
    price: 18999,
    originalPrice: 23999,
    category: "Electronics",
    subCategory: "Audio",
    brand: "Sonora Lab",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 124,
    stock: 15,
    variants: [
      { label: "Matte Onyx", colorHex: "#1C1C1E", stock: 9 },
      { label: "Warm Mist", colorHex: "#D8D3C8", stock: 6 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Battery", value: "42 Hours with Active ANC" },
      { label: "Connectivity", value: "Bluetooth 5.4 + USB-C Lossless" },
      { label: "Drivers", value: "40mm Custom Beryllium" },
    ],
  },
  {
    id: "lux-elec-02",
    name: "Aether Minimalist Hybrid Smartwatch",
    description:
      "Sapphire crystal lens over an ultra-crisp AMOLED display framed in surgical-grade brushed titanium with 14-day battery autonomy.",
    price: 14499,
    originalPrice: 17999,
    category: "Electronics",
    subCategory: "Wearables",
    brand: "ChronoLab",
    images: [
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 76,
    stock: 22,
    variants: [
      { label: "42mm Brushed Titanium", colorHex: "#8D8F94", stock: 12 },
      { label: "44mm Obsidian Black", colorHex: "#171717", stock: 10 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    specs: [
      { label: "Case", value: "Grade-5 Titanium + Sapphire Glass" },
      { label: "Water Resistance", value: "5 ATM (50 Meters)" },
      { label: "Sensors", value: "Dual-Band GPS, HR, HRV, SpO2" },
    ],
  },
  {
    id: "lux-elec-03",
    name: "Tactile 75% CNC Aluminum Mechanical Keyboard",
    description:
      "Gasket-mounted CNC-milled aluminum chassis with hot-swappable lubed switches and dye-sub PBT keycaps for whisper-quiet precision.",
    price: 11299,
    originalPrice: 13999,
    category: "Electronics",
    subCategory: "Workstation",
    brand: "KeyForm",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 53,
    stock: 11,
    variants: [
      { label: "Ivory / Linear Cream", colorHex: "#EDEAE2", stock: 6 },
      { label: "Graphite / Tactile Brown", colorHex: "#303030", stock: 5 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    specs: [
      { label: "Chassis", value: "CNC 6063 Anodized Aluminum" },
      { label: "Connection", value: "Tri-Mode Wireless + USB-C" },
      { label: "Mount", value: "Silicone Gasket Mount" },
    ],
  },
  {
    id: "lux-elec-04",
    name: "Monolith 3-in-1 Magnetic Valet Charger",
    description:
      "Weighted basalt and brushed brass wireless charging dock that simultaneously powers your phone, earbuds, and watch with clean cable routing.",
    price: 4999,
    originalPrice: 6499,
    category: "Electronics",
    subCategory: "Charging",
    brand: "Sonora Lab",
    images: [
      "https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.6,
    numReviews: 41,
    stock: 34,
    variants: [
      { label: "Slate Basalt", colorHex: "#38383A", stock: 20 },
      { label: "Warm Stone", colorHex: "#CFC9BC", stock: 14 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Output", value: "15W Qi2 + 5W Watch + 5W Buds" },
      { label: "Body", value: "Natural Basalt Stone & Brass" },
      { label: "Included", value: "45W GaN Adapter & Braided Cable" },
    ],
  },

  // ================= ACCESSORIES (4) =================
  {
    id: "lux-acc-01",
    name: "Nordic Chronograph 40mm Dress Watch",
    description:
      "Clean Bauhaus dial under domed sapphire crystal, powered by a Japanese Miyota movement and paired with quick-release Italian suede straps.",
    price: 9499,
    originalPrice: 12499,
    category: "Accessories",
    subCategory: "Timepieces",
    brand: "ChronoLab",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 87,
    stock: 19,
    variants: [
      { label: "Silver Dial / Tan Suede", colorHex: "#C79B6D", stock: 11 },
      { label: "Slate Dial / Black Leather", colorHex: "#202020", stock: 8 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Movement", value: "Miyota 6S21 Quartz Chronograph" },
      { label: "Case Size", value: "40mm x 8.5mm 316L Steel" },
      { label: "Glass", value: "Anti-Reflective Domed Sapphire" },
    ],
  },
  {
    id: "lux-acc-02",
    name: "Siena Vegetable-Tanned Leather Weekender",
    description:
      "Carry-on compliant travel duffle hand-crafted from Tuscan full-grain leather with solid brass YKK Excella hardware and padded laptop compartment.",
    price: 13999,
    originalPrice: 17499,
    category: "Accessories",
    subCategory: "Bags",
    brand: "Maison Sol",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 42,
    stock: 8,
    variants: [
      { label: "Cognac Tan", colorHex: "#9A5B32", stock: 5 },
      { label: "Deep Espresso", colorHex: "#36251B", stock: 3 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Capacity", value: "38 Liters (Cabin Approved)" },
      { label: "Leather", value: "Full-Grain Tuscan Vegetable-Tanned" },
      { label: "Lining", value: "Heavyweight Organic Cotton Twill" },
    ],
  },
  {
    id: "lux-acc-03",
    name: "Riviera Mazzucchelli Acetate Sunglasses",
    description:
      "Hand-polished Italian cellulose acetate frames fitted with polarized CR-39 mineral lenses offering 100% UVA/UVB protection.",
    price: 3899,
    originalPrice: 4999,
    category: "Accessories",
    subCategory: "Eyewear",
    brand: "Optica Studio",
    images: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.7,
    numReviews: 63,
    stock: 29,
    variants: [
      { label: "Amber Tortoise", colorHex: "#7A4B2A", stock: 16 },
      { label: "Jet Acetate", colorHex: "#171717", stock: 13 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Frame", value: "Bio-Based Mazzucchelli Acetate" },
      { label: "Lens", value: "Polarized UV400 Anti-Scratch" },
      { label: "Hinges", value: "5-Barrel German Steel" },
    ],
  },
  {
    id: "lux-acc-04",
    name: "Slim Bridle Leather Bifold Cardholder",
    description:
      "Ultra-thin everyday wallet stitched with waxed linen thread and finished with hand-burnished edges and RFID lining.",
    price: 2199,
    originalPrice: 2899,
    category: "Accessories",
    subCategory: "Small Leather Goods",
    brand: "Maison Sol",
    images: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.6,
    numReviews: 58,
    stock: 44,
    variants: [
      { label: "Chestnut", colorHex: "#6E3F24", stock: 24 },
      { label: "Charcoal", colorHex: "#242424", stock: 20 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Capacity", value: "6-8 Cards + Folded Notes" },
      { label: "Dimensions", value: "10.2cm x 7.6cm x 0.8cm" },
      { label: "Protection", value: "Integrated RFID Shield" },
    ],
  },

  // ================= HOME & LIVING (4) =================
  {
    id: "lux-home-01",
    name: "Alba Architectural Brass Table Lamp",
    description:
      "Sculptural spun-aluminum dome diffuser atop a solid brushed-brass column with stepless warm rotary dimming (2200K–3000K).",
    price: 6499,
    originalPrice: 8299,
    category: "Home & Living",
    subCategory: "Lighting",
    brand: "Form & Clay",
    images: [
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 67,
    stock: 17,
    variants: [
      { label: "Warm Ivory / Brass", colorHex: "#EFECE4", stock: 10 },
      { label: "Matte Charcoal", colorHex: "#1F1F1F", stock: 7 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Light Source", value: "CRI 96+ Warm Dim LED" },
      { label: "Height", value: "38cm x 24cm Shade Diameter" },
      { label: "Cord", value: "2m Woven Linen Cable" },
    ],
  },
  {
    id: "lux-home-02",
    name: "Kuro Hand-Thrown Stoneware Vase Trio",
    description:
      "Wheel-thrown matte stoneware vessels glazed in raw mineral chalk, warm sand, and volcanic charcoal. Fired at 1240°C for watertight durability.",
    price: 2999,
    originalPrice: 3899,
    category: "Home & Living",
    subCategory: "Ceramics",
    brand: "Form & Clay",
    images: [
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 39,
    stock: 25,
    variants: [
      { label: "Mineral Neutral Set", colorHex: "#D8D1C5", stock: 15 },
      { label: "Terracotta & Chalk", colorHex: "#C56B4B", stock: 10 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    specs: [
      { label: "Material", value: "High-Fired Stoneware Clay" },
      { label: "Finish", value: "Matte Mineral Glaze" },
      { label: "Set Includes", value: "3 Assorted Heights (14–26cm)" },
    ],
  },
  {
    id: "lux-home-03",
    name: "Stagg PID Precision Gooseneck Kettle",
    description:
      "Counterbalanced pour-over kettle with degree-accurate PID temperature control, walnut handle accent, and integrated brew timer.",
    price: 5799,
    originalPrice: 7299,
    category: "Home & Living",
    subCategory: "Coffee & Bar",
    brand: "BrewAtelier",
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 112,
    stock: 6,
    variants: [
      { label: "Matte Black / Walnut", colorHex: "#18181B", stock: 4 },
      { label: "Warm Chalk / Maple", colorHex: "#F1EEE7", stock: 2 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    specs: [
      { label: "Capacity", value: "900ml (304 Stainless Steel)" },
      { label: "Temp Range", value: "40°C – 100°C PID Hold" },
      { label: "Power", value: "1200W Quick Heat" },
    ],
  },
  {
    id: "lux-home-04",
    name: "Oslo Waffle-Weave Organic Cotton Throw",
    description:
      "Oversized breathable honeycomb throw blanket loomed from 100% GOTS-certified organic long-staple cotton with hand-knotted tassels.",
    price: 3299,
    originalPrice: 4199,
    category: "Home & Living",
    subCategory: "Textiles",
    brand: "Knit & Loom",
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.7,
    numReviews: 45,
    stock: 30,
    variants: [
      { label: "Oatmeal Ivory", colorHex: "#E8E2D5", stock: 18 },
      { label: "Burnt Sienna", colorHex: "#C85A32", stock: 12 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Size", value: "150cm x 210cm" },
      { label: "Material", value: "100% GOTS Organic Cotton" },
      { label: "Care", value: "Machine Wash Cold, Gentle" },
    ],
  },

  // ================= BEAUTY (4) =================
  {
    id: "lux-beau-01",
    name: "Botanica Cellular Barrier Renewal Serum",
    description:
      "Concentrated 15% bio-fermented niacinamide, bakuchiol, and cold-pressed sea buckthorn serum housed in UV-protective amber glass.",
    price: 2699,
    originalPrice: 3499,
    category: "Beauty",
    subCategory: "Skincare",
    brand: "Aesopica Pure",
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 89,
    stock: 38,
    variants: [
      { label: "30ml Dropper", stock: 24 },
      { label: "50ml Studio Refill", stock: 14 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Key Actives", value: "Bakuchiol, Niacinamide, Ceramides" },
      { label: "Skin Type", value: "All Skin Types (Fragrance-Free)" },
      { label: "Formulation", value: "Vegan & Cruelty-Free" },
    ],
  },
  {
    id: "lux-beau-02",
    name: "Santal & Smoked Vetiver Eau de Parfum",
    description:
      "Small-batch unisex extrait de parfum blending Mysore sandalwood, Haitian vetiver, cardamom pod, and crisp bergamot rind.",
    price: 5499,
    originalPrice: 6999,
    category: "Beauty",
    subCategory: "Fragrance",
    brand: "Maison Sillage",
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 71,
    stock: 19,
    variants: [
      { label: "50ml Extrait", stock: 12 },
      { label: "100ml Decanter", stock: 7 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    specs: [
      { label: "Concentration", value: "24% Extrait de Parfum" },
      { label: "Top Notes", value: "Cardamom, Bergamot, Pink Pepper" },
      { label: "Base Notes", value: "Mysore Sandalwood, Vetiver, Cedar" },
    ],
  },
  {
    id: "lux-beau-03",
    name: "Hinoki & Cedarwood Restorative Body Oil",
    description:
      "Fast-absorbing dry body elixir infused with Japanese hinoki cypress, jojoba seed oil, and squalane for satin hydration.",
    price: 1999,
    originalPrice: 2599,
    category: "Beauty",
    subCategory: "Body Care",
    brand: "Aesopica Pure",
    images: [
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.7,
    numReviews: 32,
    stock: 27,
    variants: [{ label: "100ml Amber Glass", stock: 27 }],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    specs: [
      { label: "Volume", value: "100ml" },
      { label: "Aroma", value: "Japanese Hinoki & Warm Cedar" },
      { label: "Texture", value: "Non-Greasy Dry Finish" },
    ],
  },
  {
    id: "lux-beau-04",
    name: "Mineral Clay & Matcha Detoxifying Mask",
    description:
      "French kaolin clay whipped with Uji ceremonial matcha and aloe leaf juice to clarify pores without stripping natural moisture.",
    price: 1699,
    originalPrice: 2199,
    category: "Beauty",
    subCategory: "Skincare",
    brand: "Aesopica Pure",
    images: [
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.6,
    numReviews: 28,
    stock: 0,
    variants: [{ label: "75g Apothecary Jar", stock: 0 }],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Weight", value: "75g" },
      { label: "Key Ingredients", value: "Kaolin Clay, Uji Matcha, Aloe" },
      { label: "Frequency", value: "1–2 Times Weekly" },
    ],
  },

  // ================= LIFESTYLE (4) =================
  {
    id: "lux-life-01",
    name: "Tokyo Brass Fountain & Rollerball Duo",
    description:
      "Machined from solid unlacquered Japanese brass that develops a rich bespoke patina over years of daily journaling and sketching.",
    price: 3499,
    originalPrice: 4499,
    category: "Lifestyle",
    subCategory: "Stationery",
    brand: "Kanso Goods",
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.9,
    numReviews: 54,
    stock: 22,
    variants: [
      { label: "Raw Brushed Brass", colorHex: "#C8A45D", stock: 14 },
      { label: "Matte Black Lacquer", colorHex: "#1C1C1C", stock: 8 },
    ],
    isActive: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    specs: [
      { label: "Material", value: "Solid Machined C36000 Brass" },
      { label: "Nib", value: "German Schmidt Fine 0.5mm" },
      { label: "Packaging", value: "Walnut Presentation Tray" },
    ],
  },
  {
    id: "lux-life-02",
    name: "Nomad Matte Ceramic-Lined Travel Tumbler",
    description:
      "Double-wall vacuum stainless flask coated inside with true ceramic glaze so specialty coffee and matcha retain pure flavor without metallic aftertaste.",
    price: 1799,
    originalPrice: 2299,
    category: "Lifestyle",
    subCategory: "Hydration",
    brand: "Kanso Goods",
    images: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.8,
    numReviews: 97,
    stock: 42,
    variants: [
      { label: "Stone Ivory / 350ml", colorHex: "#EAE6DD", stock: 22 },
      { label: "Signal Terracotta / 470ml", colorHex: "#FF623D", stock: 20 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    specs: [
      { label: "Interior", value: "True Ceramic Coating (BPA-Free)" },
      { label: "Thermal", value: "12h Hot / 24h Iced" },
      { label: "Lid", value: "360° Leakproof Sip Cap" },
    ],
  },
  {
    id: "lux-life-03",
    name: "ZenFlow Natural Cork & Tree Rubber Mat",
    description:
      "5mm sustainably harvested Portuguese cork surface bonded to dense natural tree rubber for exceptional grip during studio practice.",
    price: 2899,
    originalPrice: 3699,
    category: "Lifestyle",
    subCategory: "Wellness",
    brand: "ZenStudio",
    images: [
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.7,
    numReviews: 63,
    stock: 19,
    variants: [{ label: "183cm x 66cm / 5mm Cork", stock: 19 }],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Surface", value: "Portuguese Antimicrobial Cork" },
      { label: "Base", value: "FSC Natural Tree Rubber" },
      { label: "Includes", value: "Woven Cotton Carry Strap" },
    ],
  },
  {
    id: "lux-life-04",
    name: "Modular Tech & Passport Folio Organizer",
    description:
      "Weatherproof recycled ripstop nylon travel organizer with elastic loops for cables, AirTag pocket, and RFID passport sleeve.",
    price: 2499,
    originalPrice: 3199,
    category: "Lifestyle",
    subCategory: "Travel",
    brand: "Kanso Goods",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=85",
    ],
    rating: 4.6,
    numReviews: 38,
    stock: 7,
    variants: [
      { label: "Charcoal Ripstop", colorHex: "#27272A", stock: 4 },
      { label: "Olive Khaki", colorHex: "#5B6049", stock: 3 },
    ],
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    specs: [
      { label: "Material", value: "Recycled 420D Ripstop Nylon" },
      { label: "Zippers", value: "Water-Repellent YKK AquaGuard" },
      { label: "Weight", value: "195g" },
    ],
  },
];

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
