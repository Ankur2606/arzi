# अर्ज़ी · Arzi

**The clerk that never invents a fact.**

Arzi turns a spoken problem into a formal Indian government application: the right office, the right section of the law, the right language, and a proof that every number in the letter came from the person who spoke it.

Live: https://arzi-clerk.netlify.app · Measured: https://arzi-clerk.netlify.app/#/evals · Demo video (78s): https://arzi-clerk.netlify.app/demo.mp4

---

## The problem

Every district in India has a row of typists outside the collector's office. People who can describe their problem perfectly well in Hindi cannot write the application that problem needs: the correct addressee, the correct section, the formal register, the enclosure list. They pay ₹50–100 for a letter that is often addressed to the wrong office, and they have no way to know it.

Meanwhile the tool that could write that letter — a large language model — has a problem of its own: it invents. A wrong amount or a wrong date in a formal application is not a typo, it is a false statement to a public authority.

Arzi is built around that second problem. The letter is not generated and hoped for. It is drafted, checked against a fixed rubric in code, and redrafted until it passes, and it can only contain facts the person actually stated.

## What it does

1. **You speak** (or type) in Hindi, Hinglish or English. The microphone uses the browser's speech recognition; nothing is uploaded anywhere except the text.
2. **Arzi identifies the grievance type** out of a fixed taxonomy and pulls out facts — with the exact quote from your own words that supports each one. A value with no supporting quote is dropped, never kept.
3. **It asks only what is missing**, one question at a time, and a skipped question is never guessed at. The letter simply leaves that fact out.
4. **It drafts** in your language and script, using a knowledge base entry for that grievance type: addressee, legal provision, enclosures, and the escalation path if the office ignores you.
5. **It checks its own draft** against 14 checks in code (structure, citation, language/script, word count, placeholders, invented numbers, facts used) and redrafts with the failures as feedback, up to 3 attempts.
6. **You print it.** A4 print stylesheet; "Print / Save as PDF" uses the browser's own renderer, so Devanagari shaping is correct.

## What is real and what is not

Real, working, end to end:

- Real authority lookup: for an electricity grievance the letter is addressed to the actual distribution company for the district named, across Uttar Pradesh, Maharashtra, Bihar, West Bengal and Madhya Pradesh, each mapping sourced from the company or the regulator. An unknown place falls back to the office by designation and the app says so.
- An escalation timeline with real dates from the filing day, each step carrying the provision behind it and a label saying whether it is a deadline in the law or advice (RTI 30 day reply, the three working day zero liability window for a bank fraud, the two year consumer limitation, the magistrate route for a refused police complaint).
- An offline test suite (`npm test`, 29 tests) that runs without the network: the verifier, the parser's failure modes, the knowledge base, the API contract, the district lookup and the date arithmetic.
- Six grievance types with verified legal citations: electricity bill dispute (Electricity Act 2003 s.42(5), Ombudsman s.42(6)), police refusing to record a complaint (BNSS 2023 s.173(4), Magistrate s.175(3)), consumer complaint (Consumer Protection Act 2019 s.34–35), RTI (RTI Act 2005 s.6, first appeal s.19(1)), unpaid wages (Payment of Wages Act 1936 s.15), unauthorised bank/UPI debit (RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18; RBI Ombudsman after 30 days). Each entry in `data/authorities.json` carries its source URL and the app links to it.
- The fact extraction with per-fact quotes, the missing-fact interview, script normalisation, the draft → verify → redraft loop, and the print output.
- The eval harness in `evals/` that runs the same cases through a plain single prompt and through the pipeline, and publishes the comparison at `/#/evals`.

Not real, and the app says so:

- It does not file anything. It produces a letter you print, sign and submit yourself.
- The office name is generic ("Executive Engineer (O&M), sub-divisional office of the distribution company"). It does not look up your specific discom, municipality or bank branch.
- It is not legal advice, and a section number is not a substitute for a lawyer. Every citation links to its source so it can be checked.
- Only Hindi and English output. The taxonomy is six types; anything outside it is forced into the nearest type, and the confidence is shown.
- No accounts, no database. Nothing is stored server-side; a draft lives in your browser tab.

## Measured

`node evals/run.mjs` over 18 cases (3 per grievance type, Hinglish and English), same model (`gemini-2.5-flash`), same facts, one plain prompt versus the pipeline:

| Check | Plain prompt | Arzi |
| --- | --- | --- |
| Subject line | 0% | 100% |
| 2–4 paragraphs | 0% | 100% |
| Lists enclosures | 0% | 100% |
| Sign-off | 0% | 100% |
| No placeholders left | 22% | 100% |
| Cites the legal provision | 22% | 100% |
| No invented numbers | 56% | 83% |
| Uses the facts given | 44% | 89% |

Grievance-type classification: 18/18. Median draft: see `/#/evals` for the current run. The two checks that are not 100% are the interesting ones: they fail when the model drops a fact or adds a number, and the verifier is what catches it.

## How it is built

- `core/pipeline.mjs` — classify → extract (with quotes) → normalise to the letter's script (digits may not change) → draft → verify → redraft.
- `core/verify.mjs` — the 14 checks, including a digit-level check that every number in the letter exists in the fact sheet.
- `core/kb.mjs` + `data/authorities.json` — the knowledge base, one entry per grievance type, each with its legal source.
- `netlify/functions/api.mjs` — one serverless function, six routes: `authorities`, `classify`, `normalize`, `draft-once`, `draft`, `audit`.
- `src/App.tsx` + `src/styles.css` — the desk: what you said, the facts with their quotes, the letter, the proof.
- `evals/` — the harness behind the numbers above.

Stack: React + Vite, one Netlify function, Google Gemini (`gemini-2.5-flash`) via REST, no database, no accounts. Runs on free tiers.

## Run it

```bash
npm install
export GEMINI_API_KEY=...        # https://aistudio.google.com/apikey
node server/dev.mjs &            # api on :8787
npm run dev                      # ui on :5173, proxying /api
node evals/run.mjs               # the eval harness
```

## Why this exists

Built solo for HackOdisha 6.0 by Bhavya Pratap Singh Tomar. The idea came from watching what actually happens at a government office counter: the person knows exactly what happened, and still has to pay someone else to say it in the right words.

## Credits

The two photographs on the landing page are CC0 (public domain) from StockSnap, found through the Openverse index. Full source and licence detail is in [IMAGE-CREDITS.md](IMAGE-CREDITS.md). No scraped images, no brand logos, nothing generated.
