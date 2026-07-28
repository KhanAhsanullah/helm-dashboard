/** Demo data — used when marketplace APIs are not connected */

export const PRODUCTS = [
  { id: "P-1024", emoji: "🎧", name: "Wireless Noise-Cancelling Headphones", cat: "Audio", cost: 38,
    ch: { amazon: { price: 89.99, stock: 9, live: true }, walmart: { price: 92.0, stock: 9, live: true }, tiktok: { price: 84.99, stock: 9, live: true } } },
  { id: "P-1031", emoji: "⌚", name: "Smart Fitness Tracker Band (HR + SpO2)", cat: "Wearables", cost: 14,
    ch: { amazon: { price: 39.99, stock: 4, live: true }, walmart: { price: 41.5, stock: 4, live: true }, tiktok: { price: 36.99, stock: 4, live: true } } },
  { id: "P-1048", emoji: "🔌", name: "65W GaN Fast Charger — 3 Port USB-C", cat: "Accessories", cost: 9,
    ch: { amazon: { price: 27.99, stock: 52, live: true }, walmart: { price: 28.99, stock: 52, live: true }, tiktok: { price: 24.99, stock: 52, live: false } } },
  { id: "P-1052", emoji: "💡", name: "Smart RGB LED Strip Lights — 16ft", cat: "Home", cost: 6,
    ch: { amazon: { price: 18.99, stock: 120, live: true }, walmart: { price: 19.99, stock: 120, live: true }, tiktok: { price: 15.99, stock: 120, live: true } } },
  { id: "P-1067", emoji: "🧴", name: "Vitamin C Brightening Face Serum 30ml", cat: "Beauty", cost: 4,
    ch: { amazon: { price: 16.5, stock: 3, live: true }, walmart: { price: 17.0, stock: 3, live: false }, tiktok: { price: 14.99, stock: 3, live: true } } },
  { id: "P-1073", emoji: "🍳", name: "Non-Stick Ceramic Frying Pan 10-inch", cat: "Kitchen", cost: 11,
    ch: { amazon: { price: 32.99, stock: 28, live: true }, walmart: { price: 31.99, stock: 28, live: true }, tiktok: { price: 29.99, stock: 28, live: true } } },
  { id: "P-1088", emoji: "🎒", name: "Anti-Theft Travel Backpack (USB Port)", cat: "Bags", cost: 17,
    ch: { amazon: { price: 44.99, stock: 16, live: true }, walmart: { price: 46.0, stock: 16, live: true }, tiktok: { price: 41.99, stock: 16, live: true } } },
  { id: "P-1095", emoji: "🐶", name: "Self-Cleaning Pet Hair Slicker Brush", cat: "Pets", cost: 3,
    ch: { amazon: { price: 13.99, stock: 7, live: true }, walmart: { price: 14.5, stock: 7, live: true }, tiktok: { price: 11.99, stock: 7, live: true } } },
];

export const ORDERS = [
  { id: "#A-58213", chan: "amazon", product: "🎧 Headphones", buyer: "M. Patel", amount: 89.99, status: "Shipped", when: "12m ago", track: "TBA303217" },
  { id: "#T-22910", chan: "tiktok", product: "💡 LED Strip Lights", buyer: "j_creates", amount: 31.98, status: "Pending", when: "31m ago", track: "—" },
  { id: "#W-77451", chan: "walmart", product: "🍳 Ceramic Pan", buyer: "K. Nguyen", amount: 31.99, status: "Delivered", when: "1h ago", track: "WMT99231" },
  { id: "#A-58198", chan: "amazon", product: "🔌 GaN Charger ×2", buyer: "R. Silva", amount: 55.98, status: "Shipped", when: "2h ago", track: "TBA303204" },
  { id: "#T-22884", chan: "tiktok", product: "🧴 Vitamin C Serum", buyer: "glow_w_amy", amount: 14.99, status: "Pending", when: "3h ago", track: "—" },
  { id: "#W-77392", chan: "walmart", product: "🎒 Travel Backpack", buyer: "D. Brooks", amount: 46.0, status: "Shipped", when: "4h ago", track: "WMT99188" },
  { id: "#A-58104", chan: "amazon", product: "⌚ Fitness Band", buyer: "S. Ahmed", amount: 39.99, status: "Delivered", when: "6h ago", track: "TBA303141" },
  { id: "#T-22790", chan: "tiktok", product: "🐶 Pet Brush", buyer: "paws_n_co", amount: 23.98, status: "Cancelled", when: "9h ago", track: "—" },
  { id: "#W-77310", chan: "walmart", product: "💡 LED Strip Lights", buyer: "T. Olsen", amount: 19.99, status: "Delivered", when: "11h ago", track: "WMT99102" },
  { id: "#A-58041", chan: "amazon", product: "🎒 Travel Backpack", buyer: "L. Romano", amount: 44.99, status: "Delivered", when: "14h ago", track: "TBA303077" },
];

export const TREND = [
  { d: "Jun 13", amazon: 410, walmart: 220, tiktok: 180 },
  { d: "Jun 14", amazon: 520, walmart: 260, tiktok: 240 },
  { d: "Jun 15", amazon: 480, walmart: 240, tiktok: 300 },
  { d: "Jun 16", amazon: 610, walmart: 300, tiktok: 360 },
  { d: "Jun 17", amazon: 560, walmart: 280, tiktok: 420 },
  { d: "Jun 18", amazon: 700, walmart: 340, tiktok: 460 },
  { d: "Jun 19", amazon: 660, walmart: 360, tiktok: 540 },
  { d: "Jun 20", amazon: 740, walmart: 380, tiktok: 600 },
  { d: "Jun 21", amazon: 690, walmart: 350, tiktok: 580 },
  { d: "Jun 22", amazon: 810, walmart: 420, tiktok: 660 },
  { d: "Jun 23", amazon: 760, walmart: 400, tiktok: 720 },
  { d: "Jun 24", amazon: 880, walmart: 460, tiktok: 690 },
  { d: "Jun 25", amazon: 920, walmart: 480, tiktok: 780 },
  { d: "Jun 26", amazon: 990, walmart: 520, tiktok: 860 },
].map((r) => ({ ...r, total: r.amazon + r.walmart + r.tiktok }));
