import test from "node:test";
import assert from "node:assert/strict";
import { resolveOffice } from "../core/place.mjs";

test("a district name resolves the actual discom", () => {
  assert.match(resolveOffice({ authorityId: "electricity-bill", place: "Lucknow" }).en, /MVVNL/);
  assert.match(resolveOffice({ authorityId: "electricity-bill", place: "Bhopal" }).en, /MPMKVVCL/);
  assert.match(resolveOffice({ authorityId: "electricity-bill", place: "Patna" }).en, /SBPDCL/);
  assert.match(resolveOffice({ authorityId: "electricity-bill", place: "Kolkata" }).en, /CESC/);
});

test("a city with more than one supplier resolves to the right one", () => {
  assert.match(resolveOffice({ authorityId: "electricity-bill", place: "Mumbai" }).en, /BEST/);
});

test("an unknown place resolves to nothing rather than a guess", () => {
  assert.equal(resolveOffice({ authorityId: "electricity-bill", place: "Nagpur" }), null);
  assert.equal(resolveOffice({ authorityId: "electricity-bill", place: "" }), null);
});

test("every resolution carries a source url", () => {
  const r = resolveOffice({ authorityId: "electricity-bill", place: "Noida" });
  assert.match(r.source, /^https:\/\//);
  assert.ok(r.matched.includes("Noida"));
});

test("police and labour letters are addressed to the district officer", () => {
  assert.match(resolveOffice({ authorityId: "police-complaint", place: "Bhopal" }).en, /Superintendent of Police/);
  assert.match(resolveOffice({ authorityId: "salary-unpaid", place: "Bhopal" }).en, /Labour Commissioner/);
});
