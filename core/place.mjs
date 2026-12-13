import { STATES as DATA_STATES } from "../data/discoms.mjs";

export const STATES = DATA_STATES;

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z\u0900-\u097F ]/g, " ").replace(/\s+/g, " ").trim();

function findState(place) {
  const p = norm(place);
  for (const state of Object.keys(STATES)) {
    if (p.includes(norm(state))) return state;
  }
  const short = { "up": "Uttar Pradesh", "mp": "Madhya Pradesh", "wb": "West Bengal", "mh": "Maharashtra", "bihar": "Bihar" };
  for (const [k, v] of Object.entries(short)) {
    if (STATES[v] && p.split(" ").includes(k)) return v;
  }
  return null;
}

function findDistrict(place, state) {
  const p = norm(place);
  const districts = STATES[state]?.districts || {};
  for (const d of Object.keys(districts)) {
    if (p.includes(norm(d))) return d;
  }
  return null;
}

// A place like "Lucknow" names no state, so look the district up across every state we know.
function findAnywhere(place) {
  const p = norm(place);
  const hits = [];
  for (const [state, conf] of Object.entries(STATES)) {
    for (const d of Object.keys(conf.districts || {})) {
      if (p.includes(norm(d))) hits.push({ state, district: d });
    }
  }
  if (!hits.length) return null;
  const unique = new Set(hits.map((h) => h.state));
  return unique.size === 1 ? hits[0] : null;
}

// Resolves the actual body a letter should be addressed to, or null when we do not know.
export function resolveOffice({ authorityId, place }) {
  if (!place) return null;
  let state = findState(place);
  let district = state ? findDistrict(place, state) : null;
  if (!state) {
    const anywhere = findAnywhere(place);
    if (anywhere) { state = anywhere.state; district = anywhere.district; }
  }
  if (authorityId === "electricity-bill") {
    if (!state) return null;
    const conf = STATES[state];
    const key = (district && conf.districts[district]) || conf.default;
    const body = key ? conf.bodies[key] : null;
    if (!body) return null;
    return {
      kind: "discom",
      state,
      district,
      code: key,
      en: `Executive Engineer (O&M), ${body.en}`,
      hi: `कार्यपालक अभियंता (ओ एंड एम), ${body.hi}`,
      site: body.site || null,
      source: conf.source,
      matched: district ? `${district}, ${state}` : state,
    };
  }
  if (authorityId === "police-complaint") {
    const where = district || place;
    return {
      kind: "police",
      en: `Superintendent of Police, ${where}`,
      hi: `पुलिस अधीक्षक, ${where}`,
      source: "https://www.indiacode.nic.in/handle/123456789/20099",
      matched: where,
    };
  }
  if (authorityId === "salary-unpaid") {
    const where = state || place;
    return {
      kind: "labour",
      en: `Assistant Labour Commissioner, ${where}`,
      hi: `सहायक श्रम आयुक्त, ${where}`,
      source: "https://labour.gov.in/",
      matched: where,
    };
  }
  return null;
}
