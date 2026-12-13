import test from "node:test";
import assert from "node:assert/strict";
import { AUTHORITIES } from "../data/authorities.mjs";
import { FIELD_LABELS } from "../core/fields.mjs";
import { kbDigest } from "../core/kb.mjs";

test("six grievance types are present", () => {
  assert.equal(AUTHORITIES.length, 6);
});

test("every type carries a legal basis with a source url", () => {
  for (const a of AUTHORITIES) {
    assert.ok(a.legalBasis.length >= 1, a.id);
    for (const b of a.legalBasis) {
      assert.match(b.source, /^https:\/\//, `${a.id} source`);
      assert.ok(b.act && b.section, a.id);
      assert.ok(b.actHi, `${a.id} needs a Hindi act name`);
    }
  }
});

test("every required fact has a label in both languages", () => {
  for (const a of AUTHORITIES) {
    for (const f of [...a.facts, "applicant_name", "applicant_place"]) {
      assert.ok(FIELD_LABELS[f], `${a.id}: ${f} has no label`);
      assert.ok(FIELD_LABELS[f].hi && FIELD_LABELS[f].en, `${a.id}: ${f} needs hi and en`);
    }
  }
});

test("the digest names the office and the section in Hindi", () => {
  const d = kbDigest(AUTHORITIES[0], "hi");
  assert.match(d, /धारा/);
  assert.ok(d.includes(AUTHORITIES[0].authority.hi));
});
