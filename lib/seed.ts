import type { Category, Motif, Palette, Section } from "./types";

export interface SeedProduct {
  name: string;
  weave: string;
  category: Category;
  price: number;
  compareAt?: number;
  palette: Palette;
  sections: Section[];
  description: string;
  stock?: number;
}

const G = "#d8b25a"; // antique gold zari
const S = "#cfd3d6"; // silver zari

function p(
  name: string,
  weave: string,
  category: Category,
  price: number,
  body: string,
  border: string,
  motif: Motif,
  sections: Section[],
  description: string,
  extra: Partial<Palette> & { compareAt?: number; zari?: string } = {}
): SeedProduct {
  const { compareAt, zari, ...rest } = extra;
  return {
    name,
    weave,
    category,
    price,
    compareAt,
    palette: { body, border, zari: zari ?? G, motif, ...rest },
    sections,
    description,
  };
}

export const SEED_PRODUCTS: SeedProduct[] = [
  // ── Six Moods (silk sarees) ──────────────────────────────────────────
  p("Mayil Kanjivaram", "Kanjivaram silk", "silk-saree", 42800, "#0f5c4a", "#8c1d2c", "butta", ["moods", "rail", "look"], "Peacock green body, a wine korvai border and gold buttas scattered like dew.", { compareAt: 46900 }),
  p("Ivory Elephant Border", "Kanjivaram silk", "silk-saree", 38500, "#f1e6cf", "#b8862f", "temple", ["moods", "rail", "look"], "Ivory body with a march of zari elephants along a temple border."),
  p("Arakku Temple Silk", "Kanjivaram silk", "silk-saree", 28400, "#6e1420", "#c08a2e", "temple", ["moods", "muse", "rail"], "Deep maroon body, antique-gold temple border and a brocade pallu."),
  p("Manjal Mangalam", "Kanjivaram silk", "silk-saree", 33900, "#e0962a", "#7a1a28", "butta", ["moods", "rail"], "Turmeric gold body with a maroon border — the colour of every first morning."),
  p("Royal Cobalt Kanjivaram", "Kanjivaram silk", "silk-saree", 41200, "#1f3a9e", "#c79b3b", "paisley", ["moods", "rail", "look"], "Cobalt body, gold mango paisleys and a broad zari border."),
  p("Rani Pink Pattu", "Kanjivaram silk", "silk-saree", 36700, "#d2266b", "#e3b23c", "butta", ["moods", "rail", "look", "weave"], "Rani pink with mustard zari; bright enough for the whole mandapam."),

  // ── Try the Look: blouses & jewellery ────────────────────────────────
  p("Magenta Silk Blouse with Gold Work", "Raw silk", "half-sleeve-blouse", 5400, "#b0185a", "#d8b25a", "plain", ["look", "rail"], "Elbow-length blouse in magenta raw silk, gold-embroidered sleeves."),
  p("Dusty Rose Silk Blouse", "Raw silk", "half-sleeve-blouse", 4200, "#c97a80", "#d8b25a", "plain", ["look", "rail"], "Soft dusty rose, princess cut, zari piping at the neck."),
  p("Emerald Temple Choker", "Temple jewellery", "jewellery", 11400, "#0e6b4f", "#d8b25a", "plain", ["look"], "Gold-plated temple choker set with emerald-green stones.", { jewel: "choker" }),
  p("Emerald Jhumkas with Pearl Fringe", "Temple jewellery", "jewellery", 7200, "#0e6b4f", "#d8b25a", "plain", ["look"], "Bell jhumkas with a fringe of freshwater pearls.", { jewel: "jhumka" }),
  p("Elephant Motif Oddiyanam", "Temple jewellery", "jewellery", 13600, "#7a1a28", "#d8b25a", "plain", ["look"], "Waist belt with twin elephants facing a lotus.", { jewel: "oddiyanam" }),
  p("Cobalt and Gold Bangle Stack", "Temple jewellery", "jewellery", 3900, "#1f3a9e", "#d8b25a", "plain", ["look"], "Six bangles: four cobalt glass, two hammered gold.", { jewel: "bangle" }),
  p("Lakshmi Coin Necklace", "Temple jewellery", "jewellery", 15800, "#8c1d2c", "#d8b25a", "plain", ["look"], "Long kasu mala of Lakshmi coins.", { jewel: "necklace" }),

  // ── Pick a Silk (colour cards) ───────────────────────────────────────
  p("Monsoon Silk", "Soft silk", "silk-saree", 21900, "#1b7fb8", "#f2c14e", "stripe", ["pick", "weave"], "Rain-blue soft silk with a thin mustard stripe.", { card: "#2b8fd0" }),
  p("Sindoor Zari", "Kanjivaram silk", "silk-saree", 26500, "#c8321e", "#e9b949", "butta", ["pick"], "Sindoor red with gold buttas, made for the morning of the wedding.", { card: "#f29a1f" }),
  p("Magenta Shot Silk", "Shot silk", "silk-saree", 28800, "#b0186d", "#e1b44f", "plain", ["pick", "muse"], "Magenta warp, violet weft — it changes as you turn.", { card: "#7b2fd1" }),
  p("Palace Check", "Kanjivaram silk", "checked-saree", 19900, "#5c2a8a", "#c79b3b", "check", ["pick", "rail"], "Palace checks in aubergine and gold.", { card: "#c8213a" }),
  p("Bengal Garden", "Jamdani", "silk-saree", 24600, "#efe3c8", "#a6452c", "butta", ["pick"], "Off-white jamdani with garden buttas in rust and green.", { card: "#f0b43a" }),
  p("Kanchi Rani", "Kanjivaram silk", "silk-saree", 32400, "#d0185b", "#0f6b4b", "temple", ["pick", "weave"], "Rani pink body, parrot-green temple border.", { card: "#dc1f4f" }),
  p("Benares Gold", "Banarasi silk", "zari-brocade", 41800, "#d9a53f", "#b5822b", "paisley", ["pick", "rail"], "Gold tissue brocade, kadhua weave, heavy pallu.", { card: "#f4c21f" }),
  p("Korvai Check", "Kanjivaram silk", "checked-saree", 23700, "#1a6b3c", "#d63b2f", "check", ["pick", "rail"], "Green and red korvai checks, the old Madras way.", { card: "#2f9a48" }),
  p("Murshidabad Maroon", "Murshidabad silk", "silk-saree", 18200, "#7b1a24", "#e0a23a", "stripe", ["pick"], "Light Murshidabad silk in maroon with a mustard pallu.", { card: "#ef6a1f" }),

  // ── The Rack ─────────────────────────────────────────────────────────
  p("Neelam Zari Stripe", "Kanjivaram silk", "silk-saree", 29800, "#22307a", "#d8b25a", "stripe", ["rail", "weave"], "Sapphire body, fine gold stripes all the way down."),
  p("Koorai Madras Checks", "Cotton silk", "checked-saree", 14600, "#c33a2c", "#1e3c7a", "check", ["rail", "weave"], "Madras checks in red, indigo and gold."),
  p("Paachai Pattu Checks", "Kanjivaram silk", "checked-saree", 17800, "#3f8a3a", "#e3c65c", "check", ["rail"], "Parrot-green checks with a lime-gold border."),
  p("Kalyani Rose Checks", "Kanjivaram silk", "checked-saree", 18400, "#d2477a", "#f3e0c0", "check", ["rail"], "Rose and cream checks; light enough for the afternoon."),
  p("Kamalam Half Saree", "Silk half saree", "half-saree", 18900, "#c93a6a", "#0f6b4b", "butta", ["rail"], "Lotus pink davani over a green pavadai with a gold hem."),
  p("Coral & Teal Half Saree", "Silk half saree", "half-saree", 16400, "#e46b4f", "#126b6b", "butta", ["rail"], "Coral pavadai, teal davani, temple border hem.", { compareAt: 18200 }),
  p("Mustard & Blue Half Saree", "Silk half saree", "half-saree", 17300, "#e2a62b", "#23379a", "temple", ["rail"], "Mustard blouse and davani over a royal-blue skirt."),
  p("Wine & Green Half Saree", "Silk half saree", "half-saree", 19600, "#7a1a3a", "#156a46", "temple", ["rail"], "Wine skirt, emerald davani, broad zari hem."),
  p("Temple Red Full-Sleeve Blouse", "Silk", "full-sleeve-blouse", 6800, "#a8162c", "#d8b25a", "plain", ["rail"], "Full sleeves with a temple-border cuff."),
  p("Emerald Full-Sleeve Blouse", "Silk", "full-sleeve-blouse", 6400, "#0f6b4b", "#d8b25a", "plain", ["rail"], "Emerald silk with zari bands at the wrist."),
  p("Ivory Brocade Full-Sleeve Blouse", "Brocade", "full-sleeve-blouse", 7200, "#efe1c3", "#b8862f", "plain", ["rail"], "Ivory brocade, high neck, covered buttons."),
  p("Midnight Navy Full-Sleeve Blouse", "Silk", "full-sleeve-blouse", 5900, "#1a2350", "#d8b25a", "plain", ["rail"], "Navy silk with a tiny gold butta all over."),
  p("Mustard Half-Sleeve Blouse", "Silk", "half-sleeve-blouse", 3900, "#d9a133", "#7a1a28", "plain", ["rail"], "Mustard silk, maroon piping."),
  p("Kanchi Zari Brocade", "Kanjivaram silk", "zari-brocade", 48600, "#8a1630", "#d8b25a", "paisley", ["rail", "bridal"], "Wine body nearly covered in zari brocade."),
  p("Silver Tissue Brocade", "Tissue silk", "zari-brocade", 35200, "#e6e2dc", "#a7acb2", "paisley", ["rail"], "Silver tissue with a woven silver border.", { zari: S }),
  p("Temple Gold Brocade", "Banarasi silk", "zari-brocade", 39400, "#b98a32", "#6e1420", "paisley", ["rail", "weave"], "Gold brocade with a maroon temple border.", { compareAt: 43700 }),

  // ── The Muse (ten muses) ─────────────────────────────────────────────
  p("Neelambari Silk", "Soft silk", "silk-saree", 27300, "#4b2a7a", "#d8b25a", "check", ["muse"], "Violet body with a gold-checked border."),
  p("Wine Georgette Flight", "Georgette silk", "silk-saree", 34800, "#6b1230", "#c39b5a", "plain", ["muse"], "Plain wine drape, pallu caught mid-swirl."),
  p("Agni Tissue Silk", "Tissue silk", "silk-saree", 31200, "#c4241f", "#e6b84a", "stripe", ["muse"], "Red and gold tissue that catches every light."),
  p("Mangalam Pattu", "Kanjivaram silk", "silk-saree", 46500, "#d43f6b", "#d8b25a", "butta", ["muse", "bridal"], "Blush body with a vermilion and gold korvai border."),
  p("Kumkum Bridal Brocade", "Brocade silk", "zari-brocade", 52000, "#a1121f", "#d8b25a", "paisley", ["muse", "bridal"], "Red and gold brocade, full bridal drape."),
  p("Cocoa Chiffon Drape", "Pure chiffon", "silk-saree", 18600, "#5a3528", "#c89a62", "plain", ["muse"], "Cocoa-brown chiffon with a floating pallu."),
  p("Sindoor Paithani", "Paithani silk", "silk-saree", 38700, "#c62a2a", "#1d7b4c", "paisley", ["muse"], "Vermilion with hand-woven lotus motifs."),
  p("Swarna Kanjivaram", "Bridal Kanjivaram", "silk-saree", 16800, "#c8962f", "#7a1a28", "temple", ["muse"], "Solid gold silk, worn with temple jewellery."),

  // ── Reels ────────────────────────────────────────────────────────────
  p("Ponni Kanjivaram", "Tissue Kanjivaram", "silk-saree", 42600, "#d0a04a", "#7b2a8a", "temple", ["reels"], "Old gold body, rani-violet border — it lights up like a shrine."),
  p("Marina Morning", "Hand-block cotton silk", "silk-saree", 14200, "#e8dcc6", "#2f4a6a", "butta", ["reels"], "Block-printed morning blues, made for walks by the sea."),
  p("Kaali Banarasi", "Banarasi silk", "zari-brocade", 36400, "#1b1a1f", "#d8b25a", "paisley", ["reels"], "Black Banarasi with a gold jaal."),
  p("Pachai Pattu", "Kanjivaram silk", "silk-saree", 39200, "#4aa1c8", "#d2266b", "butta", ["reels"], "Sky-blue silk with a pink border, light as a breeze."),
  p("Galli Sindoor", "Soft silk", "silk-saree", 21400, "#b51f2c", "#f0c24a", "stripe", ["reels"], "Street-festival red with a sunflower border."),

  // ── Bridal ───────────────────────────────────────────────────────────
  p("Bandhej Sangeet Silk", "Bandhani silk", "silk-saree", 26900, "#c2172f", "#e7b23f", "butta", ["bridal"], "Bandhani dots on red silk, for the night of the sangeet.", { compareAt: 29900 }),
  p("Rani Mehendi Silk", "Kanjivaram silk", "silk-saree", 31800, "#2e7a3a", "#d2266b", "temple", ["bridal"], "Mehendi green with a rani pink border."),
  p("Muhurtham Red", "Bridal Kanjivaram", "silk-saree", 64800, "#a3101e", "#d8b25a", "temple", ["bridal"], "The muhurtham saree: deep red, double-warp, a wide temple border."),
  p("Varamahalakshmi Gold", "Tissue silk", "zari-brocade", 57400, "#d9b25a", "#9b1b2b", "temple", ["bridal"], "Gold tissue with a maroon border for the pooja."),
  p("Reception Night Plum", "Organza silk", "silk-saree", 29600, "#5b1f4a", "#c9a7c9", "plain", ["bridal"], "Plum organza with a silver border.", { zari: S }),
];
