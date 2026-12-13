import { authorityById, requiredFacts } from "./kb.mjs";
import { label } from "./fields.mjs";

const DEVANAGARI = /[\u0900-\u097F]/;

export function letterText(letter) {
  return [letter.subject, letter.addressee, letter.date, ...(letter.paragraphs || []), ...(letter.enclosures || []), letter.signoff]
    .filter(Boolean)
    .join("\n");
}

export function verifyLetter({ letter, facts, authorityId, lang }) {
  const text = letterText(letter);
  const authority = authorityById(authorityId);
  const checks = [];
  const add = (id, labelText, pass, detail = "") => checks.push({ id, label: labelText, pass, detail });

  add("subject", "Has a subject line", !!letter.subject && letter.subject.length > 8, letter.subject ? "" : "empty subject");
  add("subject-prefix", "Subject line is not double prefixed", !/^(विषय|Subject)\s*[:\-]/i.test(letter.subject || ""), letter.subject || "");
  add("addressee", "Names the office it goes to", !!letter.addressee && letter.addressee.length > 5);
  add("date", "Carries a date", /\d{1,4}/.test(String(letter.date || "")));
  add("body", "Body has 2 to 4 paragraphs", (letter.paragraphs || []).length >= 2 && (letter.paragraphs || []).length <= 4, `got ${(letter.paragraphs || []).length}`);
  add("request", "Asks for a specific action", /(request|kindly|pray|निवेदन|अनुरोध|कृपया|कार्रवाई|जाँच|जांच)/i.test(text));
  add("enclosures", "Lists enclosures", (letter.enclosures || []).length >= 1, `${(letter.enclosures || []).length} listed`);
  add("signoff", "Has a sign-off", !!letter.signoff && letter.signoff.length > 2);
  add("placeholders", "No placeholders left in the text", !/\[[^\]]*\]|XXX|TBD|<[^>]+>|\{\{/.test(text));

  const basis = authority?.legalBasis?.[0];
  const sectionDigits = basis ? basis.section.replace(/[^0-9()]/g, "") : "";
  const citeHit = basis
    ? text.includes(basis.section) ||
      text.includes(basis.act) ||
      text.includes(basis.act.split(",")[0]) ||
      (basis.actHi && text.includes(basis.actHi)) ||
      (sectionDigits.length >= 2 && text.replace(/\s/g, "").includes(sectionDigits))
    : false;
  add("citation", "Cites the legal provision", citeHit, basis ? `expected ${basis.act} ${basis.section}` : "no basis");

  const words = text.split(/\s+/).filter(Boolean).length;
  add("length", "Between 80 and 450 words", words >= 80 && words <= 450, `${words} words`);

  const devanagariChars = (text.match(/[\u0900-\u097F]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  if (lang === "hi") {
    add("script", "Written in Devanagari, not Roman Hindi", devanagariChars > 60 && devanagariChars > latinChars * 2, `devanagari ${devanagariChars}, latin ${latinChars}`);
  } else {
    add("script", "Written in English", latinChars > devanagariChars, `latin ${latinChars}, devanagari ${devanagariChars}`);
  }

  const invented = findInventedValues(text, facts);
  add("no-invention", "Every number and date traces to a stated fact", invented.length === 0, invented.length ? `not in fact sheet: ${invented.slice(0, 5).join(", ")}` : "");

  const TRANSLITERATED = new Set(["applicant_name", "applicant_place"]);
  const missing = requiredFacts(authority).filter((f) => !TRANSLITERATED.has(f) && hasValue(facts[f]) && !mentions(text, facts[f]));
  add("facts-used", "Uses the facts the applicant gave", missing.length === 0, missing.length ? `not used: ${missing.map((f) => label(f, "en")).join(", ")}` : "");

  const failures = checks.filter((c) => !c.pass);
  return {
    checks,
    failures,
    passed: failures.length === 0,
    score: Math.round(((checks.length - failures.length) / checks.length) * 100),
    invented,
    missing,
  };
}

function findInventedValues(text, facts) {
  const known = new Set();
  for (const [k, v] of Object.entries(facts)) {
    if (k.endsWith("__quote")) continue;
    if (!hasValue(v)) continue;
    for (const token of String(v).match(/\d[\d,./-]*/g) || []) known.add(normalize(token));
  }
  const candidates = new Set();
  for (const token of text.match(/\d[\d,./-]*/g) || []) {
    const n = normalize(token);
    if (n.length >= 2) candidates.add(n);
  }
  const allowed = new Set(["10", "2003", "2005", "2019", "2021", "1936", "2023", "42", "173", "175", "34", "35", "6", "19", "15", "4", "30", "15"]);
  const invented = [];
  for (const c of candidates) {
    if (known.has(c)) continue;
    if (allowed.has(c)) continue; // statutory numbers, sections and standard timelines
    invented.push(c);
  }
  return invented;
}

function normalize(token) {
  return String(token).replace(/[,\s₹]/g, "").replace(/\/+$/, "");
}

function mentions(text, value) {
  const v = String(value).trim();
  if (!v) return true;
  if (text.includes(v)) return true;
  const digits = v.replace(/\D/g, "");
  if (digits.length >= 2 && text.replace(/\D/g, "").includes(digits)) return true;
  return text.toLowerCase().includes(v.toLowerCase());
}

function hasValue(v) {
  return v !== undefined && v !== null && String(v).trim().length > 0;
}
