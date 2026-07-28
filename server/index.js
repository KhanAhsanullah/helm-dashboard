import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";
import { config } from "./config.js";
import { isAmazonConfigured, isAiConfigured } from "./config.js";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

app.use("/api", apiRouter);

app.listen(config.port, () => {
  console.log(`\n  Helm API  →  http://localhost:${config.port}`);
  console.log(`  Amazon    →  ${isAmazonConfigured() ? "credentials found (live mode ready)" : "demo mode (add .env to connect)"}`);
  console.log(`  AI Studio →  ${isAiConfigured() ? "Anthropic key found" : "add ANTHROPIC_API_KEY to .env"}\n`);
});
