// Thin Gemini REST client. No SDK, works on any Node 18+ runtime.
const KEY = () => process.env.GEMINI_API_KEY || "";
const MODEL = () => process.env.GEMINI_MODEL || "gemini-2.5-flash";
const FALLBACK = ["gemini-2.5-flash-lite", "gemini-3-flash-preview"];
const TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS || 9000);

export async function generate({ prompt, system, schema, temperature = 0.2, maxOutputTokens = 3072, model: preferred = null }) {
  const key = KEY();
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const first = preferred || MODEL();
  const models = [first, ...[MODEL(), ...FALLBACK].filter((m) => m !== first)];
  let lastErr;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const body = {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature,
            maxOutputTokens,
            ...(schema ? { responseMimeType: "application/json", responseSchema: schema } : {}),
          },
          ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        };
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT_MS) }
        );
        if (!res.ok) {
          const text = await res.text();
          if (res.status === 429 || res.status >= 500) { lastErr = new Error(`${model} ${res.status}: ${text.slice(0, 200)}`); await sleep(900 * (attempt + 1)); continue; }
          throw new Error(`${model} ${res.status}: ${text.slice(0, 300)}`);
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
        if (!text.trim()) { lastErr = new Error(`${model} returned empty text`); continue; }
        return { text, model };
      } catch (err) {
        lastErr = err;
        if (String(err.message).includes("API key")) throw err;
        // a timeout or a network failure moves on to the next model rather than hanging the request
        await sleep(400 * (attempt + 1));
      }
    }
  }
  throw lastErr || new Error("LLM call failed");
}

export async function generateJSON(opts) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { text, model } = await generate({ ...opts, temperature: attempt === 0 ? opts.temperature : 0 });
    try {
      return { data: parseJSONLoose(text), model, raw: text };
    } catch (err) {
      lastErr = err; // a truncated or malformed JSON body: ask again before failing the request
    }
  }
  throw lastErr || new Error("Could not parse JSON from model output");
}

export function parseJSONLoose(text) {
  const cleaned = String(text).replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/i, "").trim();
  try { return JSON.parse(cleaned); } catch {}
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) {
    const slice = cleaned.slice(start, end + 1);
    try { return JSON.parse(slice); } catch {}
  }
  throw new Error("Could not parse JSON from model output");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
