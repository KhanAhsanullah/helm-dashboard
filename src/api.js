const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  status: () => request("/status"),
  products: () => request("/products"),
  orders: () => request("/orders"),
  trend: () => request("/dashboard/trend"),
  channels: () => request("/channels"),
  syncAmazon: () => request("/amazon/sync", { method: "POST" }),
  testAmazon: () => request("/amazon/test"),
  generateListing: (body) =>
    request("/ai/generate-listing", { method: "POST", body: JSON.stringify(body) }),
};
