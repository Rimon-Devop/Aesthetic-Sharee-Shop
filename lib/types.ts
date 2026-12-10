export type Category =
  | "silk-saree"
  | "half-saree"
  | "full-sleeve-blouse"
  | "half-sleeve-blouse"
  | "checked-saree"
  | "zari-brocade"
  | "jewellery";

export type Motif = "butta" | "check" | "stripe" | "paisley" | "plain" | "temple";

export type Section =
  | "moods"
  | "pick"
  | "rail"
  | "muse"
  | "reels"
  | "bridal"
  | "weave"
  | "look";

export interface Palette {
  body: string; // main fabric colour
  border: string; // border colour
  zari: string; // gold / silver thread
  motif: Motif;
  card?: string; // background used for "Pick a Silk" cards
  jewel?: "choker" | "jhumka" | "bangle" | "oddiyanam" | "necklace";
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  weave: string; // e.g. "Kanjivaram silk"
  category: Category;
  description: string;
  price: number; // whole rupees
  compareAt: number | null;
  stock: number;
  palette: Palette;
  sections: Section[];
  active: boolean;
  createdAt: string;
}

export interface CartLine {
  productId: number;
  slug: string;
  name: string;
  price: number;
  qty: number;
  size?: string;
  palette: Palette;
  category: Category;
}

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  size?: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  customer: Customer;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  provider: "stripe" | "demo";
  sessionId: string | null;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  "silk-saree": "Silk Sarees",
  "half-saree": "Half Sarees",
  "full-sleeve-blouse": "Full-Sleeve Blouses",
  "half-sleeve-blouse": "Half-Sleeve Blouses",
  "checked-saree": "Checked Sarees",
  "zari-brocade": "Zari & Brocade",
  jewellery: "Temple Jewellery",
};

export const SECTION_LABELS: Record<Section, string> = {
  moods: "Six Moods",
  pick: "Pick a Silk",
  rail: "The Rack",
  muse: "The Muse",
  reels: "Silk in Motion",
  bridal: "Bridal",
  weave: "The Weave",
  look: "Try the Look",
};
