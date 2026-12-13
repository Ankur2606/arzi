import { AUTHORITIES } from "../../core/kb.mjs";
import { classifyAndExtract, draftVerified, missingFacts, questionFor, normalizeFacts, draftLetter } from "../../core/pipeline.mjs";
import { resolveOffice } from "../../core/place.mjs";
import { verifyLetter } from "../../core/verify.mjs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function routeOf(req) {
  const url = new URL(req.url, "http://local");
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api/, "").replace(/^\/api/, "");
  return (url.searchParams.get("route") || path).replace(/^\/+/, "");
}

export default async (req) => {
  const route = routeOf(req);
  try {
    if (req.method === "GET" && (route === "authorities" || route === "")) {
      return json({
        authorities: AUTHORITIES.map((a) => ({
          id: a.id,
          title: a.title,
          authority: a.authority,
          legalBasis: a.legalBasis,
          escalation: a.escalation,
          documents: a.documents,
          facts: a.facts,
          escalationPlan: a.escalationPlan || [],
        })),
      });
    }

    if (req.method === "POST" && route === "classify") {
      const { utterance, lang } = await req.json();
      if (!utterance || String(utterance).trim().length < 8) return json({ error: "Tell me what happened in a sentence or two." }, 400);
      const result = await classifyAndExtract({ utterance, lang });
      const missing = missingFacts(result.authorityId, result.facts).map((field) => ({ field, question: questionFor(field, result.language) }));
      return json({ ...result, missing });
    }

    if (req.method === "POST" && route === "draft") {
      const { authorityId, facts, lang } = await req.json();
      const result = await draftVerified({ authorityId, facts: facts || {}, lang: lang || "hi" });
      return json(result);
    }

    // One model call per request, so no single step can run past the platform's limit.
    if (req.method === "POST" && route === "normalize") {
      const { facts, lang } = await req.json();
      const normalized = await normalizeFacts({ facts: facts || {}, lang: lang || "hi" });
      return json({ facts: normalized });
    }

    if (req.method === "POST" && route === "draft-once") {
      const { authorityId, facts, lang, feedback, place } = await req.json();
      const office = resolveOffice({ authorityId, place: place || (facts || {}).applicant_place || "" });
      const { letter, model } = await draftLetter({ authorityId, facts: facts || {}, lang: lang || "hi", feedback: feedback || null, office });
      return json({ letter, model });
    }

    if (req.method === "POST" && route === "audit") {
      const { letter, facts, authorityId, lang } = await req.json();
      return json(verifyLetter({ letter, facts: facts || {}, authorityId, lang: lang || "hi" }));
    }

    return json({ error: "not found", route }, 404);
  } catch (err) {
    return json({ error: String(err.message || err) }, 500);
  }
};

export const config = { path: "/api/*" };
