import test from "node:test";
import assert from "node:assert/strict";
import { verifyLetter } from "../core/verify.mjs";

const facts = {
  consumer_number: "4521987650",
  billed_amount: "4200 रुपये",
  expected_amount: "800 रुपये",
  applicant_name: "सुनीता बाई",
  applicant_place: "भोपाल",
  complaint_date: "12/12/2026",
};

const good = {
  subject: "गलत बिजली बिल के सुधार हेतु आवेदन",
  addressee: "कार्यपालक अभियंता (ओ एंड एम), वितरण कंपनी",
  date: "12/12/2026",
  paragraphs: [
    "सविनय निवेदन है कि मेरा उपभोक्ता संख्या 4521987650 है और सितंबर माह का बिल 4200 रुपये आया है, जबकि पिछला बिल 800 रुपये था।",
    "विद्युत अधिनियम, 2003 की धारा 42(5) के अंतर्गत प्रत्येक वितरण लाइसेंसधारी के पास उपभोक्ताओं की शिकायतों के निवारण के लिए एक फोरम स्थापित करना अनिवार्य है। मेरे द्वारा पहले भी मौखिक शिकायत की गई थी परंतु कोई कार्रवाई नहीं हुई। अतः आपसे प्रार्थना है कि इस बिल की जाँच कर सुधार किया जाए और मुझे लिखित सूचना दी जाए।",
  ],
  enclosures: ["विवादित बिल की प्रति", "पिछले तीन बिल"],
  signoff: "भवदीय,",
  lang: "hi",
};

test("a clean letter passes every check", () => {
  const r = verifyLetter({ letter: good, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.equal(r.passed, true, JSON.stringify(r.failures));
  assert.equal(r.score, 100);
  assert.equal(r.checks.length, 14);
});

test("an invented amount is caught", () => {
  const letter = { ...good, paragraphs: [good.paragraphs[0].replace("800 रुपये", "7777 रुपये"), good.paragraphs[1]] };
  const r = verifyLetter({ letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.equal(r.passed, false);
  assert.ok(r.invented.includes("7777"), JSON.stringify(r.invented));
  assert.ok(r.failures.some((f) => f.id === "no-invention"));
});

test("a leftover placeholder is caught", () => {
  const letter = { ...good, paragraphs: [good.paragraphs[0] + " [consumer number]", good.paragraphs[1]] };
  const r = verifyLetter({ letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.ok(r.failures.some((f) => f.id === "placeholders"));
});

test("a letter that cites nothing fails the citation check", () => {
  const letter = { ...good, paragraphs: [good.paragraphs[0], "कृपया मेरे बिल की जाँच करें और सुधार करें।"] };
  const r = verifyLetter({ letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.ok(r.failures.some((f) => f.id === "citation"));
});

test("an english letter in hindi mode fails the script check", () => {
  const letter = { ...good, paragraphs: ["My consumer number is 4521987650 and the September bill was 4200 rupees against 800 last month, which is wrong on the face of it.", "Under section 42(5) of the Electricity Act 2003 the licensee must provide a forum, so please check this bill and correct it and tell me in writing."] };
  const r = verifyLetter({ letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.ok(r.failures.some((f) => f.id === "script"));
});

test("a dropped fact is reported, not silently ignored", () => {
  const letter = { ...good, paragraphs: [good.paragraphs[0].replace("800 रुपये", "800"), good.paragraphs[1]] };
  const r = verifyLetter({ letter, facts, authorityId: "electricity-bill", lang: "hi" });
  assert.ok(r.checks.find((c) => c.id === "facts-used"));
});
