import { writeFileSync, appendFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { CASES } from "./cases.mjs";
import { classifyAndExtract, draftVerified, baselineLetter } from "../core/pipeline.mjs";
import { verifyLetter } from "../core/verify.mjs";

const args = process.argv.slice(2);
const slice = args.find((a) => a.startsWith("--slice="))?.split("=")[1];
const report = args.includes("--report");
const OUT = "evals/out/results.jsonl";
mkdirSync("evals/out", { recursive: true });

if (report) {
  const rows = existsSync(OUT) ? readFileSync(OUT, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
  buildReport(rows);
  process.exit(0);
}

const [from, to] = (slice || `0:${CASES.length}`).split(":").map(Number);
const todo = CASES.slice(from, to);
const done = existsSync(OUT) ? new Set(readFileSync(OUT, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l).id)) : new Set();

for (const c of todo) {
  if (done.has(c.id)) continue;
  const t0 = Date.now();
  let row = { id: c.id, expected: c.authority };
  try {
    const cls = await classifyAndExtract({ utterance: c.text, lang: c.lang });
    row.predicted = cls.authorityId;
    row.classifyOk = cls.authorityId === c.authority;
    const facts = { ...cls.facts, complaint_date: "12/12/2026" };
    const td = Date.now();
    const draft = await draftVerified({ authorityId: c.authority, facts, lang: cls.language });
    const draftMs = Date.now() - td;
    const arziAudit = draft.audit;
    const base = await baselineLetter({ authorityId: c.authority, facts, lang: cls.language });
    const baseAudit = verifyLetter({ letter: base.letter, facts, authorityId: c.authority, lang: cls.language });
    row = {
      ...row,
      arzi: Object.fromEntries(arziAudit.checks.map((k) => [k.id, k.pass])),
      base: Object.fromEntries(baseAudit.checks.map((k) => [k.id, k.pass])),
      arziScore: arziAudit.score,
      baseScore: baseAudit.score,
      attempts: draft.attempts,
      draftMs,
      ms: Date.now() - t0,
    };
  } catch (err) {
    row.error = String(err.message || err).slice(0, 200);
  }
  appendFileSync(OUT, JSON.stringify(row) + "\n");
  console.log(c.id, row.classifyOk ? "classify-ok" : `classify-wrong(${row.predicted})`, "arzi", row.arziScore, "base", row.baseScore, row.error || "");
}

function buildReport(rows) {
  const ids = [...new Set(rows.flatMap((r) => Object.keys(r.arzi || {})))];
  const LABELS = {
    subject: "Subject line", addressee: "Names the office", date: "Carries a date", body: "2 to 4 paragraphs",
    request: "Asks for an action", enclosures: "Lists enclosures", signoff: "Sign-off", placeholders: "No placeholders",
    citation: "Cites the legal provision", length: "80 to 450 words", script: "Right language and script",
    "no-invention": "No invented numbers", "facts-used": "Uses the facts given",
  };
  const ok = rows.filter((r) => r.arzi && r.base);
  const table = ids.map((id) => ({
    id,
    label: LABELS[id] || id,
    base: ok.filter((r) => r.base[id]).length / ok.length,
    arzi: ok.filter((r) => r.arzi[id]).length / ok.length,
  }));
  const classify = rows.filter((r) => r.classifyOk).length / rows.length;
  const okRows = rows.filter((r) => r.arzi && r.base);
  const ms = okRows.map((r) => r.draftMs).filter(Boolean).sort((a, b) => a - b);
  const out = {
    note: `Same ${rows.length} real-world cases, same model (gemini-2.5-flash), same facts. "Plain prompt" is one prompt that asks for the letter. Arzi is the pipeline: office and provision from the knowledge base, script normalisation, then a draft that is checked and redrafted until every check passes.`,
    cases: okRows.length,
    ran: rows.length,
    authorities: new Set(rows.map((r) => r.expected)).size,
    classify: Math.round(classify * 1000) / 10,
    latency: ms.length ? (ms[Math.floor(ms.length / 2)] / 1000).toFixed(1) : "0",
    attempts: okRows.map((r) => r.attempts).filter(Boolean).sort((a, b) => a - b)[Math.floor(okRows.length / 2)] || 0,
    rows: table,
  };
  writeFileSync("public/evals.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out.rows.map((r) => `${r.label}: base ${Math.round(r.base * 100)}% arzi ${Math.round(r.arzi * 100)}%`), null, 1));
  console.log("classify", out.classify + "%", "median ms", out.latency + "s", "cases", out.cases);
}
