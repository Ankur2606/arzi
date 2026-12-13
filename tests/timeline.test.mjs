import test from "node:test";
import assert from "node:assert/strict";
import { buildTimeline, addDays } from "../core/timeline.mjs";

test("day offsets roll across months and years", () => {
  assert.equal(addDays(new Date(Date.UTC(2026, 11, 20)), 30), "2027-01-19");
  assert.equal(addDays(new Date(Date.UTC(2026, 0, 31)), 1), "2026-02-01");
});

test("the RTI timeline carries the thirty day reply date", () => {
  const t = buildTimeline({ authorityId: "rti", startDate: "12/12/2026", lang: "en" });
  const reply = t.find((s) => s.basis.includes("s.7(1)"));
  assert.ok(reply, "the reply deadline step must exist");
  assert.equal(reply.date, "2027-01-11");
  assert.equal(reply.statutory, true);
});

test("a bank fraud timeline keeps the three working day window", () => {
  const t = buildTimeline({ authorityId: "upi-bank-fraud", startDate: "2026-12-12", lang: "en" });
  assert.ok(t.some((s) => s.day === 3 && /zero/i.test(s.text)));
});

test("every step has a basis and a date", () => {
  for (const id of ["electricity-bill", "police-complaint", "consumer-complaint", "rti", "salary-unpaid", "upi-bank-fraud"]) {
    const t = buildTimeline({ authorityId: id, startDate: "2026-12-12", lang: "hi" });
    assert.ok(t.length >= 2, id);
    for (const s of t) {
      assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/, id);
      assert.ok(s.basis.length > 4, id);
      assert.ok(s.text.length > 10, id);
    }
  }
});
