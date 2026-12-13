import { authorityById } from "./kb.mjs";

// Dates are computed from the day the letter is filed, so the person can see
// what happens on day 0, day 30 and after, with the provision behind each step.
export function buildTimeline({ authorityId, startDate, lang = "hi" }) {
  const authority = authorityById(authorityId);
  const plan = authority?.escalationPlan || [];
  const start = parseDate(startDate) || new Date();
  return plan.map((step) => ({
    day: step.day,
    date: addDays(start, step.day),
    text: lang === "hi" ? step.hi : step.en,
    basis: step.basis,
    statutory: !!step.statutory,
  }));
}

export function addDays(date, days) {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function parseDate(value) {
  const s = String(value || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) return new Date(Date.UTC(+m[3], +m[2] - 1, +m[1]));
  return null;
}
