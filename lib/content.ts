// Editorial content that sits around the products. Product data lives in the database.

export const LOOKS: { name: string; note: string; pieces: string[] }[] = [
  { name: "Peacock Morning", note: "Green and wine for the temple walk.", pieces: ["mayil-kanjivaram", "dusty-rose-silk-blouse", "emerald-temple-choker", "emerald-jhumkas-with-pearl-fringe", "elephant-motif-oddiyanam"] },
  { name: "Ivory Muhurtham", note: "Ivory and gold, quiet and bright.", pieces: ["ivory-elephant-border", "dusty-rose-silk-blouse", "lakshmi-coin-necklace", "emerald-jhumkas-with-pearl-fringe", "elephant-motif-oddiyanam"] },
  { name: "Cobalt Evening", note: "Cobalt silk with magenta at the sleeve.", pieces: ["royal-cobalt-kanjivaram", "magenta-silk-blouse-with-gold-work", "emerald-temple-choker", "emerald-jhumkas-with-pearl-fringe", "cobalt-and-gold-bangle-stack"] },
  { name: "Rani Sangeet", note: "Pink, mustard and loud on purpose.", pieces: ["rani-pink-pattu", "magenta-silk-blouse-with-gold-work", "lakshmi-coin-necklace", "emerald-jhumkas-with-pearl-fringe", "cobalt-and-gold-bangle-stack"] },
  { name: "Arakku Festival", note: "Maroon silk, temple gold.", pieces: ["arakku-temple-silk", "mustard-half-sleeve-blouse", "lakshmi-coin-necklace", "elephant-motif-oddiyanam"] },
  { name: "Turmeric Pooja", note: "Turmeric gold for the morning pooja.", pieces: ["manjal-mangalam", "temple-red-full-sleeve-blouse", "emerald-temple-choker", "emerald-jhumkas-with-pearl-fringe"] },
];

export const REEL_META: Record<string, { place: string; length: string }> = {
  "ponni-kanjivaram": { place: "Lamp room, Kanchipuram", length: "0:24" },
  "marina-morning": { place: "Mylapore to the sea", length: "0:18" },
  "kaali-banarasi": { place: "Studio, Varanasi mill", length: "0:21" },
  "pachai-pattu": { place: "The pond at dusk", length: "0:16" },
  "galli-sindoor": { place: "Festival street", length: "0:19" },
};

export const NAV = [
  { id: "home", label: "Home" },
  { id: "look", label: "Try the Look" },
  { id: "pick", label: "Pick a Silk" },
  { id: "rack", label: "The Rack" },
  { id: "muse", label: "The Muse" },
  { id: "bridal", label: "Bridal" },
  { id: "weave", label: "The Weave" },
];

export const TICKER = [
  "PURE ZARI — Silver core zari woven into every temple border",
  "THE RACK — Browse the full rail of silks",
  "BRIDAL — Heirloom bridal silks for the day that matters",
  "THE LOOMS — Handwoven in Kanchipuram, one saree at a time",
  "TRY THE LOOK — Eight looks, styled head to toe",
];

export const SIZES = ["32", "34", "36", "38", "40", "42"];
