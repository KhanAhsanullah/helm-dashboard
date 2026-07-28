import { config, isAiConfigured } from "../config.js";

const CHANNEL_NAMES = {
  amazon: "Amazon",
  walmart: "Walmart",
  tiktok: "TikTok Shop",
};

export async function generateListing({ name, details, channel }) {
  if (!isAiConfigured()) {
    throw new Error("ANTHROPIC_API_KEY not set in .env");
  }

  const channelName = CHANNEL_NAMES[channel] || "Amazon";
  const prompt = `You are a senior e-commerce listing strategist for ${channelName}.
Write a high-converting, SEO-optimized listing.

Product name: ${name}
Key details / features: ${details || "(none provided — infer sensible ones)"}

Return ONLY raw JSON (no markdown, no backticks, no commentary) with EXACTLY this shape:
{
  "title": "string, max 180 chars, keyword-rich and natural",
  "bullets": ["5 benefit-led bullet points, each under 18 words"],
  "description": "60-80 word persuasive paragraph",
  "keywords": ["10 short search keywords/phrases"],
  "priceNote": "one-sentence pricing or positioning tip for ${channelName}"
}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.anthropic.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: config.anthropic.model,
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API error: ${res.status} ${err}`);
  }

  const data = await res.json();
  let text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

  text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = text.indexOf("{");
  const e = text.lastIndexOf("}");
  if (s !== -1 && e !== -1) text = text.slice(s, e + 1);

  return JSON.parse(text);
}
