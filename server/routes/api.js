import { Router } from "express";
import {
  getProducts,
  getOrders,
  getTrend,
  getChannels,
  getStatus,
  syncAmazon,
} from "../services/data.js";
import { generateListing } from "../services/ai.js";
import { testAmazonConnection } from "../services/amazon.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, service: "helm-api" });
});

router.get("/status", async (_req, res) => {
  try {
    res.json(await getStatus());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/products", async (_req, res) => {
  try {
    res.json(await getProducts());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/orders", async (_req, res) => {
  try {
    res.json(await getOrders());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/dashboard/trend", (_req, res) => {
  res.json(getTrend());
});

router.get("/channels", async (_req, res) => {
  try {
    res.json(await getChannels());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/ai/generate-listing", async (req, res) => {
  try {
    const { name, details, channel } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ error: "Product name is required" });
    }
    const result = await generateListing({ name, details, channel: channel || "amazon" });
    res.json(result);
  } catch (err) {
    res.status(err.message.includes("ANTHROPIC") ? 503 : 500).json({ error: err.message });
  }
});

router.post("/amazon/sync", async (_req, res) => {
  try {
    const data = await syncAmazon();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/amazon/test", async (_req, res) => {
  const result = await testAmazonConnection();
  res.status(result.ok ? 200 : 503).json(result);
});

export default router;
