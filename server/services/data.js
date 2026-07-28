import { PRODUCTS, ORDERS, TREND } from "../data/mock.js";
import { isAmazonConfigured } from "../config.js";
import {
  fetchAmazonOrders,
  fetchAmazonInventory,
  getAmazonStatus,
  syncAmazon,
} from "./amazon.js";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function mergeAmazonInventory(products, inventory) {
  if (!inventory.length) return products;

  return products.map((p, i) => {
    const inv = inventory[i] || inventory.find((x) => x.sku === p.id);
    if (!inv) return p;
    return {
      ...p,
      ch: {
        ...p.ch,
        amazon: {
          ...p.ch.amazon,
          stock: inv.stock,
          live: true,
        },
      },
    };
  });
}

function mergeAmazonOrders(orders, amazonOrders) {
  if (!amazonOrders.length) return orders;
  const nonAmazon = orders.filter((o) => o.chan !== "amazon" || !o._live);
  return [...amazonOrders, ...nonAmazon.filter((o) => o.chan !== "amazon")].slice(0, 30);
}

export async function getProducts() {
  let products = clone(PRODUCTS);
  let amazonLive = false;

  if (isAmazonConfigured()) {
    try {
      const inventory = await fetchAmazonInventory();
      if (inventory.length) {
        products = mergeAmazonInventory(products, inventory);
        amazonLive = true;
      }
    } catch {
      /* keep demo products */
    }
  }

  return {
    products,
    meta: { amazonLive, source: amazonLive ? "mixed" : "demo" },
  };
}

export async function getOrders() {
  let orders = clone(ORDERS);
  let amazonLive = false;

  if (isAmazonConfigured()) {
    try {
      const amazonOrders = await fetchAmazonOrders();
      if (amazonOrders.length) {
        orders = mergeAmazonOrders(orders, amazonOrders);
        amazonLive = true;
      }
    } catch {
      /* keep demo orders */
    }
  }

  return {
    orders,
    meta: { amazonLive, source: amazonLive ? "mixed" : "demo" },
  };
}

export function getTrend() {
  return { trend: clone(TREND), meta: { source: "demo" } };
}

export async function getChannels() {
  const amazon = getAmazonStatus();
  const amazonListings = PRODUCTS.filter((p) => p.ch.amazon.live).length;

  return {
    channels: {
      amazon: {
        status: amazon.connected ? "connected" : amazon.configured ? "error" : "demo",
        listings: amazonListings,
        region: amazon.region || "US · North America",
        sync: amazon.lastSync || "demo mode",
        health: amazon.connected ? 98 : amazon.configured ? 40 : 100,
        mode: amazon.mode,
        error: amazon.lastError,
      },
      walmart: {
        status: "demo",
        listings: PRODUCTS.filter((p) => p.ch.walmart.live).length,
        region: "US Marketplace",
        sync: "demo mode",
        health: 95,
        mode: "demo",
      },
      tiktok: {
        status: "demo",
        listings: PRODUCTS.filter((p) => p.ch.tiktok.live).length,
        region: "US Shop",
        sync: "demo mode",
        health: 0,
        mode: "demo",
      },
    },
  };
}

export async function getStatus() {
  const amazon = getAmazonStatus();
  return {
    backend: "ok",
    amazon,
    ai: { configured: Boolean(process.env.ANTHROPIC_API_KEY) },
    dataMode: amazon.connected ? "live" : "demo",
  };
}

export { syncAmazon };
