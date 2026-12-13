import { generateJSON, generate } from "./llm.mjs";
import { AUTHORITIES, authorityById, requiredFacts, kbDigest } from "./kb.mjs";
import { label, FIELD_HINTS } from "./fields.mjs";
import { verifyLetter } from "./verify.mjs";
import { resolveOffice } from "./place.mjs";

const CLASSIFY_SCHEMA = {
  type: "object",
  properties: {
    authority_id: { type: "string", enum: AUTHORITIES.map((a) => a.id) },
    confidence: { type: "number" },
    language: { type: "string", enum: ["hi", "en"] },
    summary: { type: "string" },
  },
  required: ["authority_id", "confidence", "language", "summary"],
};

const LETTER_SCHEMA = {
  type: "object",
  properties: {
    subject: { type: "string" },
    paragraphs: { type: "array", items: { type: "string" } },
    enclosures: { type: "array", items: { type: "string" } },
    signoff: { type: "string" },
  },
  required: ["subject", "paragraphs", "enclosures", "signoff"],
};

const SYSTEM = `You are Arzi, a clerk who drafts formal Indian government applications for people who cannot write them.
Rules you never break:
1. Never invent a fact. Use only values present in the FACT SHEET. If a value is absent, leave the sentence out instead of guessing.
2. Never write a placeholder such as [name], XXX, TBD or <amount>. If something is unknown, omit it.
3. Match the register of an Indian official application: subject line, respectful address, plain factual sentences, a clear request, list of enclosures.
4. Cite the legal provision given in the KNOWLEDGE BASE exactly once, in the paragraph that explains why the application is being made.
5. Write only in the requested language. Hindi means Devanagari script, not Roman letters.`;

export async function classifyAndExtract({ utterance, lang = "hi" }) {
  const classifyPrompt = `A citizen described a problem to a clerk. Decide which grievance type it is and which language they spoke.

GRIEVANCE TYPES:
${AUTHORITIES.map((a) => `- ${a.id}: ${a.title.en} / ${a.title.hi}`).join("\n")}

CITIZEN SAID:
"""${utterance}"""

Return authority_id (one of the ids above), confidence 0-1, language "hi" or "en" (the language they spoke, not the script), and a one-line summary in English.`;

  const { data, model } = await generateJSON({ prompt: classifyPrompt, system: SYSTEM, schema: CLASSIFY_SCHEMA, temperature: 0 });
  const authority = authorityById(data.authority_id) || AUTHORITIES[0];
  const language = data.language || lang;
  const facts = await extractFacts({ utterance, authority, language });
  return { authorityId: authority.id, confidence: data.confidence ?? 0, language, facts, summary: data.summary || "", model };
}

export async function extractFacts({ utterance, authority, language }) {
  const fields = [...authority.facts, "applicant_name", "applicant_place"];
  const schema = {
    type: "object",
    properties: {
      facts: {
        type: "object",
        properties: Object.fromEntries(
          fields.map((f) => [
            f,
            {
              type: "object",
              properties: { value: { type: "string" }, quote: { type: "string" } },
              required: ["value", "quote"],
            },
          ])
        ),
      },
    },
    required: ["facts"],
  };
  const prompt = `Read what the citizen said and copy out the facts they actually stated.

CITIZEN SAID:
"""${utterance}"""

For each field below: put the value in "value" (exact digits and words the citizen used, no tidying) and in "quote" the exact fragment of the sentence that proves it. If the citizen did not state it, use an empty string for both.

Two different amounts in one sentence are two different fields: what was charged goes in the "charged" field, what the citizen believes is right goes in the "should be" field.

${fields.map((f) => `- ${f}: ${label(f, "en")}${FIELD_HINTS[f] ? ` (${FIELD_HINTS[f]})` : ""}`).join("\n")}`;

  const { data } = await generateJSON({ prompt, system: SYSTEM, schema, temperature: 0 });
  const out = {};
  for (const [k, v] of Object.entries(data.facts || {})) {
    const value = String(v?.value || "").trim();
    const quote = String(v?.quote || "").trim();
    if (!value || /^(unknown|not stated|n\/a|null|none|-)$/i.test(value)) continue;
    if (!quote) continue; // a value with no supporting quote is a guess, so drop it
    out[k] = value;
    out[k + "__quote"] = quote;
  }
  return out;
}

// Turns the citizen's own words into clean values in the letter's script.
// Digits, amounts and reference numbers are copied exactly; nothing new is added.
export async function normalizeFacts({ facts, lang }) {
  const entries = Object.entries(facts).filter(([k, v]) => !k.endsWith("__quote") && String(v).trim());
  if (!entries.length) return {};
  const schema = {
    type: "object",
    properties: { values: { type: "object", properties: Object.fromEntries(entries.map(([k]) => [k, { type: "string" }])) } },
    required: ["values"],
  };
  const prompt = `Rewrite these fact values for a formal application letter written in ${lang === "hi" ? "Hindi (Devanagari)" : "English"}.

Rules:
- Keep every digit exactly as given. Never change, round or convert a number, date, amount or reference number.
- Write names, places, months and currency words in the letter's script (Bhopal becomes भोपाल, September becomes सितंबर, "rupaye" becomes रुपये). No Latin words may remain except reference codes and account numbers.
- Do not add information. Do not drop information.

${entries.map(([k, v]) => `- ${k}: ${v}`).join("\n")}`;
  // a mechanical rewrite, so the small fast model does it
  const { data } = await generateJSON({ prompt, system: SYSTEM, schema, temperature: 0, model: process.env.FAST_MODEL || "gemini-2.5-flash-lite" });
  const out = { ...facts };
  for (const [k, v] of Object.entries(data.values || {})) {
    const cleaned = String(v || "").trim();
    if (!cleaned) continue;
    if (!sameDigits(String(facts[k] || ""), cleaned)) continue; // a normalisation may not change the numbers
    out[k] = cleaned;
  }
  return out;
}

function sameDigits(a, b) {
  return a.replace(/\D/g, "") === b.replace(/\D/g, "");
}

export function missingFacts(authorityId, facts) {
  const authority = authorityById(authorityId);
  if (!authority) return [];
  return requiredFacts(authority).filter((f) => !hasValue(facts[f]));
}

export function questionFor(field, lang) {
  const l = label(field, lang);
  return lang === "hi" ? `कृपया बताइए: ${l}?` : `Please tell me: ${l}?`;
}

export async function draftLetter({ authorityId, facts, lang = "hi", feedback = null, office = null }) {
  const authority = authorityById(authorityId);
  if (!authority) throw new Error("Unknown grievance type: " + authorityId);
  const factSheet = Object.entries(facts)
    .filter(([, v]) => hasValue(v))
    .map(([k, v]) => `- ${label(k, "en")}: ${v}`)
    .join("\n");

  const langName = lang === "hi" ? "Hindi (Devanagari script)" : "English";
  const addressee = (office && (office[lang] || office.en)) || authority.authority[lang] || authority.authority.en;
  const prompt = `Draft a formal application letter.

LANGUAGE: ${langName}
APPLICANT: ${facts.applicant_name || ""}, ${facts.applicant_place || ""}
ADDRESSEE: ${addressee}

KNOWLEDGE BASE
${kbDigest(authority, lang)}

FACT SHEET (the only facts you may use)
${factSheet}
${feedback ? `\nThe previous draft failed these checks. Fix them:\n${feedback}` : ""}

Write the subject line, exactly 2 to 4 body paragraphs (merge related points instead of adding paragraphs), the enclosure list, and the sign-off. The body must say what happened, the facts with their exact values, the legal provision, and a specific request for action with a time limit. Enclosures come from the knowledge base documents that the applicant actually has.

Do not repeat the addressee inside the body: the letter already prints the office above the subject line.
Do not put the date inside the sign-off.
Every word of the letter must be in the requested language. Only names, numbers and reference codes may stay in Latin script. Never paste the applicant's raw words from another language into the letter.`;

  const { data, model } = await generateJSON({ prompt, system: SYSTEM, schema: LETTER_SCHEMA, temperature: 0.25 });
  const drop = /^(सेवा में|सेवा,\s*$|To,|To the)/i;
  const letter = {
    subject: String(data.subject || "").trim().replace(/^(विषय|Subject)\s*[:\-–]\s*/i, ""),
    paragraphs: (data.paragraphs || [])
      .map((p) => String(p).trim())
      .filter((p) => p && !drop.test(p))
      .map((p) => p.replace(/^दिनांक\s*[:\-]?\s*[\d/.\-]+\s*$/,'').trim())
      .filter(Boolean),
    enclosures: (data.enclosures || []).map((p) => String(p).trim()).filter(Boolean),
    signoff: String(data.signoff || (lang === "hi" ? "भवदीय," : "Yours faithfully,")).trim(),
    date: facts.complaint_date || todayISO(),
    addressee,
    office: office || null,
    applicant: [facts.applicant_name, facts.applicant_place].filter(Boolean).join(", "),
    lang,
    authorityId,
  };
  return { letter, model };
}

export async function draftVerified({ authorityId, facts, lang = "hi", maxAttempts = 3 }) {
  let feedback = null;
  let last = null;
  const normalized = await normalizeFacts({ facts, lang });
  // resolve before normalisation: the place is usually written in Latin in the citizen's own words
  const office = resolveOffice({ authorityId, place: facts.applicant_place || normalized.applicant_place || "" });
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { letter, model } = await draftLetter({ authorityId, facts: normalized, lang, feedback, office });
    const audit = verifyLetter({ letter, facts: normalized, authorityId, lang });
    last = { letter, audit, model, attempts: attempt, facts: normalized };
    if (audit.passed) return last;
    feedback = audit.failures.map((f) => `- ${f.label}: ${f.detail}`).join("\n");
  }
  return last;
}

// Used by the eval harness: a plain single-shot prompt with no knowledge base and no verifier.
export async function baselineLetter({ authorityId, facts, lang = "hi" }) {
  const authority = authorityById(authorityId);
  const factSheet = Object.entries(facts)
    .filter(([, v]) => hasValue(v))
    .map(([k, v]) => `${label(k, "en")}: ${v}`)
    .join("; ");
  const prompt = `Write a formal application letter in ${lang === "hi" ? "Hindi (Devanagari)" : "English"} to ${authority.authority.en} about this problem: ${authority.title.en}. Facts: ${factSheet}.`;
  const { text } = await generate({ prompt, temperature: 0.25, maxOutputTokens: 1400 });
  return {
    letter: {
      subject: "",
      paragraphs: text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
      enclosures: [],
      signoff: "",
      date: facts.complaint_date || todayISO(),
      addressee: authority.authority.en,
      applicant: [facts.applicant_name, facts.applicant_place].filter(Boolean).join(", "),
      lang,
      authorityId,
      raw: text,
    },
  };
}

function sanitizeFacts(facts) {
  const out = {};
  for (const [k, v] of Object.entries(facts)) {
    if (v === null || v === undefined) continue;
    const s = String(v).trim();
    if (!s || /^(unknown|not stated|n\/a|null|none)$/i.test(s)) continue;
    out[k] = s;
  }
  return out;
}

function hasValue(v) {
  return v !== undefined && v !== null && String(v).trim().length > 0;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
