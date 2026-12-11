import { AUTHORITIES } from "../data/authorities.mjs";

export { AUTHORITIES };

export function authorityById(id) {
  return AUTHORITIES.find((a) => a.id === id) || null;
}

export function requiredFacts(authority) {
  return [...(authority?.facts || []), "applicant_name", "applicant_place"];
}

export function kbDigest(authority, lang = "en") {
  if (!authority) return "";
  const basis = authority.legalBasis
    .map((b) => `${lang === "hi" && b.actHi ? b.actHi : b.act}, ${lang === "hi" ? "धारा" : "Section"} ${b.section.replace(/^Section\s*/i, "")} (${b.note})`)
    .join("; ");
  return [
    `Grievance type: ${authority.title[lang] || authority.title.en}`,
    `Addressee: ${authority.authority[lang] || authority.authority.en}`,
    `Legal basis: ${basis}`,
    `Documents to enclose: ${(authority.documents[lang] || authority.documents.en).join("; ")}`,
    `Next step if ignored: ${authority.escalation[lang] || authority.escalation.en}`,
  ].join("\n");
}
