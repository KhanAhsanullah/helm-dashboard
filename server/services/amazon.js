import SellingPartner from "amazon-sp-api";
import { config, isAmazonConfigured } from "../config.js";

let client = null;
let lastSyncAt = null;
let lastError = null;

function getClient() {
  if (!isAmazonConfigured()) return null;
  if (!client) {
    client = new SellingPartner({
      region: config.amazon.region,
      refresh_token: config.amazon.refreshToken,
      credentials: {
        SELLING_PARTNER_APP_CLIENT_ID: config.amazon.clientId,
        SELLING_PARTNER_APP_CLIENT_SECRET: config.amazon.clientSecret,
      },
    });
  }
  return client;
}

function relativeTime(isoDate) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function mapOrderStatus(status) {
  const map = {
    Pending: "Pending",
    Unshipped: "Pending",
    PartiallyShipped: "Shipped",
    Shipped: "Shipped",
    Canceled: "Cancelled",
    Unfulfillable: "Cancelled",
  };
  return map[status] || "Pending";
}

function transformOrder(order, items = []) {
  const firstItem = items[0];
  return {
    id: `#A-${order.AmazonOrderId}`,
    chan: "amazon",
    product: firstItem?.Title ? firstItem.Title.slice(0, 40) : "Amazon order",
    buyer: order.BuyerInfo?.BuyerEmail?.split("@")[0] || "Customer",
    amount: parseFloat(order.OrderTotal?.Amount || "0"),
    status: mapOrderStatus(order.OrderStatus),
    when: relativeTime(order.PurchaseDate),
    track: order.EarliestShipDate ? `TBA${String(order.AmazonOrderId).slice(-6)}` : "—",
    _live: true,
    _purchaseDate: order.PurchaseDate,
  };
}

export function getAmazonStatus() {
  return {
    configured: isAmazonConfigured(),
    connected: isAmazonConfigured() && !lastError,
    mode: isAmazonConfigured() ? (lastError ? "error" : "live") : "demo",
    lastSync: lastSyncAt ? relativeTime(lastSyncAt) : null,
    lastError: lastError?.message || null,
    region: config.amazon.marketplaceId === "ATVPDKIKX0DER" ? "US · North America" : config.amazon.marketplaceId,
  };
}

export async function fetchAmazonOrders(days = 14) {
  const sp = getClient();
  if (!sp) return [];

  const createdAfter = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const result = await sp.callAPI({
    operation: "getOrders",
    endpoint: "orders",
    query: {
      MarketplaceIds: [config.amazon.marketplaceId],
      CreatedAfter: createdAfter,
      MaxResultsPerPage: 50,
    },
  });

  const orders = result?.Orders || [];
  const transformed = [];

  for (const order of orders.slice(0, 20)) {
    try {
      const itemsResult = await sp.callAPI({
        operation: "getOrderItems",
        endpoint: "orders",
        path: { orderId: order.AmazonOrderId },
      });
      transformed.push(transformOrder(order, itemsResult?.OrderItems || []));
    } catch {
      transformed.push(transformOrder(order));
    }
  }

  lastSyncAt = new Date().toISOString();
  lastError = null;
  return transformed;
}

export async function fetchAmazonInventory() {
  const sp = getClient();
  if (!sp) return [];

  try {
    const result = await sp.callAPI({
      operation: "getInventorySummaries",
      endpoint: "fbaInventory",
      query: {
        granularityType: "Marketplace",
        granularityId: config.amazon.marketplaceId,
        marketplaceIds: [config.amazon.marketplaceId],
      },
    });
    lastSyncAt = new Date().toISOString();
    lastError = null;
    return (result?.inventorySummaries || result?.payload?.inventorySummaries || []).map((item) => ({
      sku: item.sellerSku,
      asin: item.asin,
      name: item.productName || item.sellerSku,
      stock: item.totalQuantity ?? item.inventoryDetails?.fulfillableQuantity ?? 0,
    }));
  } catch (err) {
    lastError = err;
    return [];
  }
}

export async function syncAmazon() {
  if (!isAmazonConfigured()) {
    throw new Error("Amazon SP-API credentials not configured. Add them to .env");
  }
  try {
    const [orders, inventory] = await Promise.all([
      fetchAmazonOrders(),
      fetchAmazonInventory(),
    ]);
    return { orders, inventory, syncedAt: new Date().toISOString() };
  } catch (err) {
    lastError = err;
    throw err;
  }
}

export async function testAmazonConnection() {
  if (!isAmazonConfigured()) {
    return { ok: false, message: "Credentials missing in .env" };
  }
  try {
    await fetchAmazonOrders(7);
    return { ok: true, message: "Connected to Amazon SP-API" };
  } catch (err) {
    lastError = err;
    return { ok: false, message: err.message || "Connection failed" };
  }
}
