process.env.GEMINI_API_KEY = "test-key-not-used"; // the network is stubbed below
import test from "node:test";
import assert from "node:assert/strict";

// Stub the network so the API contract is tested without spending a model call.
const reply = (obj) => ({ ok: true, status: 200, json: async () => obj, text: async () => JSON.stringify(obj) });
const originalFetch = globalThis.fetch;

function stubGemini({ classify = "electricity-bill", letter } = {}) {
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    const prompt = body.contents[0].parts[0].text;
    let text = "{}";
    if (prompt.includes("Decide which grievance type")) text = JSON.stringify({ authority_id: classify, confidence: 0.9, language: "hi", summary: "bill" });
    else if (prompt.includes("copy out the facts")) text = JSON.stringify({ facts: { consumer_number: { value: "4521987650", quote: "consumer number 4521987650" } } });
    else if (prompt.includes("Rewrite these fact values")) text = JSON.stringify({ values: { consumer_number: "4521987650" } });
    else if (prompt.includes("Draft a formal application")) text = JSON.stringify(letter || {
      subject: "गलत बिजली बिल के सुधार हेतु आवेदन",
      paragraphs: ["मेरा उपभोक्ता संख्या 4521987650 है और बिल गलत है। विद्युत अधिनियम, 2003 की धारा 42(5) के अंतर्गत शिकायत का अधिकार है।", "अतः अनुरोध है कि जाँच कर सुधार किया जाए।"],
      enclosures: ["बिल की प्रति"],
      signoff: "भवदीय,",
    });
    return reply({ candidates: [{ content: { parts: [{ text }] } }] });
  };
}

const { default: handler } = await import("../netlify/functions/api.mjs");
const call = async (route, body, method = "POST") => {
  const res = await handler(new Request(`http://local/api/${route}`, { method, headers: { "content-type": "application/json" }, body: method === "GET" ? undefined : JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};

test("authorities route lists the six types", async () => {
  const r = await call("authorities", null, "GET");
  assert.equal(r.status, 200);
  assert.equal(r.body.authorities.length, 6);
});

test("a too short utterance is refused with a message", async () => {
  const r = await call("classify", { utterance: "bill" });
  assert.equal(r.status, 400);
  assert.match(r.body.error, /sentence/i);
});

test("classify returns a type, facts with quotes and the missing questions", async () => {
  stubGemini();
  const r = await call("classify", { utterance: "mera bijli ka bill galat aaya, consumer number 4521987650" });
  assert.equal(r.status, 200);
  assert.equal(r.body.authorityId, "electricity-bill");
  assert.ok(r.body.facts.consumer_number__quote, "the quote must be kept");
  assert.ok(Array.isArray(r.body.missing) && r.body.missing.length > 0);
  assert.ok(r.body.missing[0].question.length > 5);
  globalThis.fetch = originalFetch;
});

test("draft-once returns a letter, audit scores it", async () => {
  stubGemini();
  const facts = { consumer_number: "4521987650", applicant_name: "सुनीता", applicant_place: "भोपाल", complaint_date: "12/12/2026" };
  const d = await call("draft-once", { authorityId: "electricity-bill", facts, lang: "hi" });
  assert.equal(d.status, 200);
  assert.ok(d.body.letter.paragraphs.length >= 2);
  const a = await call("audit", { letter: d.body.letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.equal(a.status, 200);
  assert.ok(a.body.checks.length >= 10);
  assert.equal(typeof a.body.score, "number");
  globalThis.fetch = originalFetch;
});

test("an unknown route is a 404, not a crash", async () => {
  const r = await call("nope", {});
  assert.equal(r.status, 404);
});
