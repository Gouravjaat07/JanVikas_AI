// Groq LLM proxy (OpenAI-compatible)
// Endpoint: https://api.groq.com/openai/v1/chat/completions
// Docs: https://console.groq.com/docs/models

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

export async function llmChat({
  model = "llama-3.3-70b-versatile",
  messages,
  response_format,
  temperature = 0.3,
  max_tokens = 1500,
}) {
  const key = process.env.GROQ_API_KEY;

  if (!key) {
    throw new Error("GROQ_API_KEY is missing in .env.local");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const body = {
      model,
      messages,
      temperature,
      max_tokens,
    };

    // Groq supports JSON mode on most current models
    if (response_format) {
      body.response_format = response_format;
    }

    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const txt = await response.text();
      console.error("Groq API Error:");
      console.error(txt);
      throw new Error(`Groq API ${response.status}: ${txt}`);
    }

    const json = await response.json();
    return json.choices?.[0]?.message?.content ?? "";
  } catch (err) {
    clearTimeout(timeout);
    console.error("LLM REQUEST FAILED");
    console.error(err);
    throw err;
  }
}

export async function llmJSON({ system, user, image_base64, model = "llama-3.3-70b-versatile" }) {
  // NOTE: Groq's text models (llama-3.3-70b-versatile, llama-3.1-8b-instant) do NOT
  // support images. If image_base64 is passed, we drop it and note that in the prompt
  // so the LLM doesn't hallucinate image findings. See "Image support" note below.
  const userContent = image_base64
    ? `${user}\n\n(Note: an image was attached by the citizen, but this model cannot view images. Set "image_findings" to "image not analysed".)`
    : user;

  const messages = [
    { role: "system", content: system },
    { role: "user", content: userContent },
  ];

  const raw = await llmChat({
    model,
    messages,
    response_format: { type: "json_object" },
    temperature: 0.2,
    max_tokens: 2000,
  });

  try {
    const jsonStart = raw.indexOf("{");
    const jsonEnd = raw.lastIndexOf("}");
    const jsonStr = jsonStart >= 0 && jsonEnd > jsonStart ? raw.slice(jsonStart, jsonEnd + 1) : raw;
    return JSON.parse(jsonStr);
  } catch (e) {
    return { _raw: raw, _error: "json_parse_failed" };
  }
}

export const ANALYSIS_SYSTEM_PROMPT = `You are JanVikas AI — an expert Indian civic-issue analyst assisting Members of Parliament, government officials, and citizens. Analyse the given citizen complaint (text and optional image) with high accuracy and return STRICT JSON matching exactly this schema:
{
  "category": one of ["Roads & Transport", "Water Supply", "Sanitation & Waste", "Electricity", "Healthcare", "Education", "Public Safety", "Housing", "Environment", "Corruption", "Employment", "Other"],
  "department": string (specific Indian government department/agency e.g. "PWD", "BMC Water Dept", "State Electricity Board", "Municipal Corporation"),
  "summary": string (one clean sentence describing the issue),
  "detected_language": string (e.g. English, Hindi, Hinglish, Marathi),
  "translated_english": string (English translation of complaint),
  "sentiment": { "label": one of ["positive","neutral","negative","angry"], "score": number -1..1 },
  "urgency": { "level": one of ["critical","high","medium","low"], "score": number 0..1, "reason": string },
  "trust_score": number 0..1 (higher = more credible; consider specificity, image evidence, no spam markers),
  "is_spam": boolean,
  "tags": array of 3-6 short lower-case keyword strings,
  "cluster_key": string (2-4 word normalised topic key e.g. "pothole-main-road", "open-drain-overflow"),
  "suggested_action": string (one concise recommendation for the authority),
  "image_findings": string (what the image shows, or "no image"),
  "explanation": string (2-3 sentence explanation of the analysis - explainable AI)
}
Return ONLY the JSON. No prose.`;