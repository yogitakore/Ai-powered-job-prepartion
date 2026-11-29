import Groq from "groq-sdk";

let cachedClient = null;
let cachedModel = process.env.GROQ_MODEL || null;

const PREFERRED_CHAT_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
  "llama-3.3-70b-versatile",
  "allam-2-7b",
];

const EXCLUDED_MODEL_SUBSTRINGS = [
  "whisper",
  "orpheus",
  "prompt-guard",
  "safeguard",
  "tts",
];

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured in backend/.env");
  }
  if (!cachedClient) {
    cachedClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return cachedClient;
}

async function listAvailableChatModels(groq) {
  try {
    const list = await groq.models.list();
    const ids = (list.data || []).map((m) => m.id);
    const filtered = ids.filter(
      (id) => !EXCLUDED_MODEL_SUBSTRINGS.some((bad) => id.toLowerCase().includes(bad))
    );
    const ordered = [];
    for (const pref of PREFERRED_CHAT_MODELS) {
      if (filtered.includes(pref)) ordered.push(pref);
    }
    for (const id of filtered) {
      if (!ordered.includes(id)) ordered.push(id);
    }
    return ordered.length > 0 ? ordered : PREFERRED_CHAT_MODELS;
  } catch {
    return PREFERRED_CHAT_MODELS;
  }
}

async function resolveChatModel(groq, forceRefresh = false) {
  if (cachedModel && !forceRefresh) {
    return cachedModel;
  }
  const available = await listAvailableChatModels(groq);
  cachedModel = available[0];
  return cachedModel;
}

export async function runChatCompletion({
  messages,
  systemPrompt = "You are an expert career coach and technical interviewer.",
  temperature = 0.7,
  jsonMode = false,
}) {
  const groq = getGroqClient();
  let model = await resolveChatModel(groq);

  const attempt = async (targetModel, useJsonFormat) => {
    const payload = {
      model: targetModel,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      temperature,
    };
    if (useJsonFormat) {
      payload.response_format = { type: "json_object" };
    }
    const completion = await groq.chat.completions.create(payload);
    return completion.choices?.[0]?.message?.content || "";
  };

  try {
    return await attempt(model, jsonMode);
  } catch (err) {
    const msg = String(err?.message || "");
    if (
      err?.status === 404 ||
      err?.status === 413 ||
      err?.status === 429 ||
      msg.includes("model_not_found") ||
      msg.includes("rate_limit_exceeded")
    ) {
      const available = await listAvailableChatModels(groq);
      const nextModel = available.find((m) => m !== model) || model;
      cachedModel = nextModel;
      try {
        return await attempt(nextModel, jsonMode);
      } catch (retryErr) {
        if (jsonMode && retryErr?.status === 400) {
          return await attempt(nextModel, false);
        }
        throw retryErr;
      }
    }
    if (jsonMode && err?.status === 400) {
      return await attempt(model, false);
    }
    throw err;
  }
}

export function extractJson(rawText) {
  const trimmed = String(rawText || "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Failed to parse structured JSON response from AI");
  }
}
