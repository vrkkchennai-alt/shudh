// ─────────────────────────────────────────────────────────────
//  SHUDH STORE SETTINGS — edit this one file to go live.
// ─────────────────────────────────────────────────────────────

export const store = {
  name: "Shudh",
  tagline: "For a Pure You",

  // Main / internal WhatsApp number — every order is sent here.
  // Country code + number, digits only (no +, spaces or dashes).
  whatsappNumber: "918122918181",

  // Customer care number (call or WhatsApp) and email, shown to customers.
  careNumber: "918122618181",
  careNumberDisplay: "+91 81226 18181",
  careEmail: "ikshanalifesciences@gmail.com",

  // UPI details customers pay to.
  upiId: "yourname@okbank",
  upiPayeeName: "Shudh",

  // Delivery charges (in rupees).
  deliveryFee: 49,
  freeDeliveryAbove: 499,

  // Allow cash on delivery?
  allowCOD: true,

  // Where you deliver (shown in FAQ).
  deliveryNote: "We deliver across [YOUR CITIES / PINCODES] in [X–Y] days.",
};

export type Product = {
  id: string;
  name: string;
  size: string; // pad length
  pack: number; // pads per pack
  price: number; // rupees per pack
  padHeight: number; // px, for the pad picture
  desc: string;
};

// XXL size and pack count are from the pack artwork. Regular/XL sizes and ALL prices are placeholders — replace with real values.
export const products: Product[] = [
  { id: "regular", name: "Regular", size: "240 mm", pack: 8, price: 149, padHeight: 170, desc: "Everyday comfort for light to medium flow days." },
  { id: "xl", name: "XL", size: "280 mm", pack: 7, price: 179, padHeight: 205, desc: "Longer cover with wider wings for heavier days." },
  { id: "xxl", name: "XXL", size: "320 mm", pack: 15, price: 249, padHeight: 230, desc: "XXL coverage with a 320 mm length, for heavy flow days and restful nights." },
];
