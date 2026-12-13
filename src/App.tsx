import { useEffect, useMemo, useRef, useState } from "react";

type Fact = { field: string; value: string; quote?: string };
type TimelineStep = { day: number; statutory: boolean; basis: string; en: string; hi: string };
type Authority = {
  id: string;
  title: { en: string; hi: string };
  authority: { en: string; hi: string };
  legalBasis: { act: string; actHi?: string; section: string; note: string; source: string }[];
  escalation: { en: string; hi: string };
  documents: { en: string[]; hi: string[] };
  escalationPlan?: TimelineStep[];
};
type Letter = { subject: string; paragraphs: string[]; enclosures: string[]; signoff: string; date: string; addressee: string; applicant: string; lang: string };
type Check = { id: string; label: string; pass: boolean; detail: string };
type Audit = { checks: Check[]; passed: boolean; score: number; invented: string[]; failures: Check[] };

const SAMPLES = [
  { label: "बिजली का बिल", text: "Sir mera bijli ka bill galat aaya hai. Pichle mahine 800 rupaye tha, is mahine 4200 rupaye ka bill aa gaya. Consumer number 4521987650 hai, September ka bill hai. Main Bhopal me rehta hoon, naam Sunita Bai." },
  { label: "वेतन नहीं मिला", text: "Meri company ne teen mahine ka salary nahi diya. Main Rohit Kumar hoon, Indore me rehta hoon. Sharma Traders me accountant tha, 15000 rupaye mahina. January se March tak 45000 rupaye baaki hai." },
  { label: "पैसे गलत कटे", text: "Mere bank account se 4999 rupaye cut gaye jo maine nahi kiye. SBI ka account hai, 3 December ko hua, UTR 445566778899 hai. Mera naam Asha Devi hai, Gwalior se hoon." },
];

export default function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  if (hash.startsWith("#/evals")) return <Evals />;

  return <Desk />;
}

function Desk() {
  const [stage, setStage] = useState<"landing" | "interview" | "drafting" | "ready">("landing");
  const [utterance, setUtterance] = useState("");
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [authorityId, setAuthorityId] = useState("");
  const [facts, setFacts] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState<{ field: string; question: string }[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [letter, setLetter] = useState<Letter | null>(null);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [meta, setMeta] = useState<{ ms: number; attempts: number; model: string } | null>(null);
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"letter" | "facts" | "proof">("letter");
  const recognition = useRef<any>(null);

  useEffect(() => {
    fetch("/api/authorities").then((r) => r.json()).then((d) => setAuthorities(d.authorities || [])).catch(() => {});
  }, []);

  const authority = useMemo(() => authorities.find((a) => a.id === authorityId), [authorities, authorityId]);

  async function start(text: string) {
    const input = (text || utterance).trim();
    if (input.length < 8) { setError("A sentence or two is enough to start."); return; }
    setError(""); setUtterance(input); setStage("drafting"); setLetter(null); setAudit(null);
    try {
      const res = await fetch("/api/classify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ utterance: input }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAuthorityId(data.authorityId);
      setFacts(data.facts || {});
      setLang(data.language === "en" ? "en" : "hi");
      setMissing(data.missing || []);
      setQIndex(0);
      if ((data.missing || []).length) { setStage("interview"); } else { await draft(data.authorityId, data.facts || {}, data.language); }
    } catch (err: any) {
      setError(err.message || "Something went wrong."); setStage("landing");
    }
  }

  // The draft runs as short steps from here, one model call per request, so a slow
  // model response can never take the whole request past the platform limit.
  async function draft(aid = authorityId, f = facts, l = lang) {
    setStage("drafting"); setError("");
    const t0 = performance.now();
    const post = async (route: string, body: any, tries = 2): Promise<any> => {
      let lastErr: any;
      for (let i = 0; i < tries; i++) {
        try {
          const res = await fetch(`/api/${route}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
          const data = await res.json();
          if (data.error) throw new Error(data.error);
          return data;
        } catch (err) {
          lastErr = err;
          if (i + 1 < tries) await new Promise((r) => setTimeout(r, 700));
        }
      }
      throw lastErr;
    };
    try {
      const rawPlace = String(f.applicant_place || "");
      const norm = await post("normalize", { facts: f, lang: l });
      const normalized = norm.facts || f;
      let feedback: string | null = null;
      let last: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const once = await post("draft-once", { authorityId: aid, facts: normalized, lang: l, feedback, place: rawPlace });
        const audit = await post("audit", { letter: once.letter, facts: normalized, authorityId: aid, lang: l });
        last = { letter: once.letter, audit, model: once.model, attempts: attempt };
        if (audit.passed) break;
        feedback = (audit.failures || []).map((x: any) => `- ${x.label}: ${x.detail}`).join("\n");
      }
      setLetter(last.letter); setAudit(last.audit);
      setFacts(Object.fromEntries(Object.entries(normalized).filter(([k]) => !k.endsWith("__quote"))) as Record<string, string>);
      setMeta({ ms: Math.round(performance.now() - t0), attempts: last.attempts, model: last.model || "" });
      setStage("ready");
    } catch (err: any) {
      setError(err.message || "Draft failed."); setStage("ready");
    }
  }

  function nextQuestion(skip = false) {
    const q = missing[qIndex];
    const nextFacts = { ...facts };
    if (!skip && answer.trim() && q) { nextFacts[q.field] = answer.trim(); nextFacts[q.field + "__quote"] = answer.trim(); }
    setFacts(nextFacts);
    setAnswer("");
    if (qIndex + 1 < missing.length) setQIndex(qIndex + 1);
    else draft(authorityId, nextFacts, lang);
  }

  function toggleMic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setError("This browser cannot listen. Type it instead."); return; }
    if (listening) { recognition.current?.stop(); setListening(false); return; }
    const r = new SR();
    r.lang = "hi-IN"; r.interimResults = true; r.continuous = false;
    r.onresult = (e: any) => {
      const text = Array.from(e.results).map((x: any) => x[0].transcript).join(" ");
      setUtterance(text);
    };
    r.onend = () => setListening(false);
    r.onerror = () => { setListening(false); setError("Could not hear that. Type it instead."); };
    recognition.current = r; r.start(); setListening(true);
  }

  const factList: Fact[] = Object.entries(facts)
    .filter(([k]) => !k.endsWith("__quote"))
    .map(([k, v]) => ({ field: k, value: v as string, quote: facts[k + "__quote"] as string }));

  return (
    <div className="shell">
      <header className="top">
        <a className="brand" href="#/" onClick={() => { setStage("landing"); setHash(""); }}>
          <span className="mark">अ</span>
          <span className="brandtext"><b>अर्ज़ी</b><i>arzi</i></span>
        </a>
        <div className="topright">
          <span className="tagline">the clerk that never invents a fact</span>
          <a className="ghost" href="#/evals">measured</a>
        </div>
      </header>

      {stage === "landing" && (
        <main className="landing">
          <h1>
            Speak your problem.
            <br />
            Walk out with the <em>right</em> application.
          </h1>
          <p className="sub">
            Half of India pays a typist outside a government office to write what they are already saying out loud.
            Arzi hears you in Hindi or English, finds the office and the law that applies, and drafts the letter.
            Every number in it comes from your mouth, and it can prove that.
          </p>

          <div className={`composer ${listening ? "listening" : ""}`}>
            <textarea
              value={utterance}
              onChange={(e) => setUtterance(e.target.value)}
              placeholder="बोलिए या लिखिए…  e.g. mera bijli ka bill galat aaya hai, 4200 rupaye"
              rows={3}
            />
            <div className="composerbar">
              <button className={`mic ${listening ? "on" : ""}`} onClick={toggleMic} title="Speak">
                {listening ? "■" : "🎙"}
              </button>
              <button className="primary" onClick={() => start("")} disabled={!utterance.trim()}>
                Draft it →
              </button>
            </div>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="samples">
            <span>Try:</span>
            {SAMPLES.map((s) => (
              <button key={s.label} className="chip" onClick={() => { setUtterance(s.text); start(s.text); }}>{s.label}</button>
            ))}
          </div>

          <section className="how">
            <div><b>1.</b> You speak. Nothing is invented.</div>
            <div><b>2.</b> It asks only the questions that office needs.</div>
            <div><b>3.</b> You get a printable letter, with the section of the law on it.</div>
          </section>
        </main>
      )}

      {stage === "interview" && missing[qIndex] && (
        <main className="interview">
          <div className="progress">
            <span>Question {qIndex + 1} of {missing.length}</span>
            <div className="bar"><i style={{ width: `${((qIndex) / missing.length) * 100}%` }} /></div>
          </div>
          <h2 className="question">{missing[qIndex].question}</h2>
          <input
            autoFocus
            className="answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") nextQuestion(); }}
            placeholder={lang === "hi" ? "उत्तर लिखिए…" : "Type the answer…"}
          />
          <div className="row">
            <button className="ghost" onClick={() => nextQuestion(true)}>Skip</button>
            <button className="primary" onClick={() => nextQuestion()}>{qIndex + 1 === missing.length ? "Draft the letter →" : "Next →"}</button>
          </div>
          <p className="hint">A skipped question never becomes a guess. The letter simply leaves it out.</p>
        </main>
      )}

      {stage === "drafting" && (
        <main className="drafting">
          <div className="spinner" />
          <p>Finding the office, the section and the format…</p>
        </main>
      )}

      {stage === "ready" && letter && (
        <main className="desk">
          <div className="mobiletabs">
            <button className={tab === "facts" ? "on" : ""} onClick={() => setTab("facts")}>Facts</button>
            <button className={tab === "letter" ? "on" : ""} onClick={() => setTab("letter")}>Letter</button>
            <button className={tab === "proof" ? "on" : ""} onClick={() => setTab("proof")}>Proof</button>
          </div>

          <aside className={`rail ${tab === "facts" ? "show" : ""}`}>
            <h3>What you told me</h3>
            <p className="said">“{utterance}”</p>
            <h3>Facts I will use <span className="count">{factList.length}</span></h3>
            <ul className="facts">
              {factList.map((f) => (
                <li key={f.field}>
                  <span className="tick">✓</span>
                  <div>
                    <b>{f.value}</b>
                    {f.quote && <small>“{f.quote}”</small>}
                  </div>
                </li>
              ))}
            </ul>
            {authority && (
              <>
                <h3>Goes to</h3>
                <p className="office">{(letter as any).office ? ((letter as any).office[lang] || (letter as any).office.en) : authority.authority[lang]}</p>
                {(letter as any).office ? (
                  <p className="officeNote">
                    matched from {(letter as any).office.matched} ·{" "}
                    <a href={(letter as any).office.source} target="_blank" rel="noreferrer">source</a>
                  </p>
                ) : (
                  <p className="officeNote">We do not have the exact office for this place yet, so the letter names the office by designation. Check the local office before sending.</p>
                )}
                <h3>Enclose</h3>
                <ul className="docs">{(authority.documents[lang] || authority.documents.en).map((d) => <li key={d}>{d}</li>)}</ul>
              </>
            )}
          </aside>

          <section className={`paperwrap ${tab === "letter" ? "show" : ""}`}>
            <div className="paper" id="paper">
              <div className="paperhead">
                <div className="appname">{letter.applicant || facts.applicant_name}</div>
                <div className="appplace">{facts.applicant_place}</div>
              </div>
              <div className="paperdate">{formatDate(letter.date)}</div>
              <div className="to">
                <span>{letter.lang === "en" ? "To," : "सेवा में,"}</span>
                <b>{letter.addressee}</b>
              </div>
              <p className="subject"><b>{letter.lang === "en" ? "Subject:" : "विषय:"}</b> {letter.subject}</p>
              <p className="salute">{letter.lang === "en" ? "Dear Sir / Madam," : "महोदय / महोदया,"}</p>
              {letter.paragraphs.map((p, i) => <p key={i} className="body">{p}</p>)}
              {letter.enclosures.length > 0 && (
                <div className="encl">
                  <b>{letter.lang === "en" ? "Enclosures:" : "संलग्नक:"}</b>
                  <ol>{letter.enclosures.map((e) => <li key={e}>{e}</li>)}</ol>
                </div>
              )}
              <div className="sign">
                <div>{letter.signoff}</div>
                <div className="signname">{letter.applicant || facts.applicant_name}</div>
                {facts.applicant_place && <div className="signplace">{facts.applicant_place}</div>}
              </div>
            </div>
            {authority?.escalationPlan?.length ? (
              <section className="timeline">
                <h3>What happens next</h3>
                <p className="timelineLead">
                  Dates counted from the day this letter is filed, {formatDate(letter.date)}. Each step shows the provision it rests on, and whether it is a deadline in the law or our advice.
                </p>
                <ol>
                  {authority.escalationPlan.map((s) => (
                    <li key={s.day + s.basis}>
                      <div className="tlwhen">
                        <b>{s.day === 0 ? "Day 0" : `Day ${s.day}`}</b>
                        <span>{addDaysLabel(letter.date, s.day)}</span>
                      </div>
                      <div className="tlwhat">
                        <p>{lang === "hi" ? s.hi : s.en}</p>
                        <small>
                          {s.basis}
                          <em className={s.statutory ? "law" : "advice"}>{s.statutory ? "deadline in the law" : "our advice"}</em>
                        </small>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
            <div className="papertools">
              <button className="primary" onClick={() => window.print()}>Print / Save as PDF</button>
              <button className="ghost" onClick={() => navigator.clipboard?.writeText(letterText(letter))}>Copy text</button>
              <button className="ghost" onClick={() => { setStage("landing"); setLetter(null); setAudit(null); setUtterance(""); setFacts({}); }}>New application</button>
            </div>
          </section>

          <aside className={`proof ${tab === "proof" ? "show" : ""}`}>
            <h3>The proof</h3>
            <div className="score">
              <div className="ring" style={{ ["--p" as any]: `${audit?.score ?? 0}` }}>
                <span>{audit?.score ?? 0}<small>%</small></span>
              </div>
              <div>
                <b>{audit?.passed ? "Every check passed" : `${audit?.failures.length} checks open`}</b>
                <small>{meta?.attempts} draft{meta?.attempts === 1 ? "" : "s"} · {meta ? (meta.ms / 1000).toFixed(1) : "0"}s · every check run in code</small>
              </div>
            </div>
            <ul className="checks">
              {audit?.checks.map((c) => (
                <li key={c.id} className={c.pass ? "ok" : "bad"}>
                  <span>{c.pass ? "✓" : "!"}</span>
                  <div><b>{c.label}</b>{c.detail && <small>{c.detail}</small>}</div>
                </li>
              ))}
            </ul>
            {authority && (
              <p className="cite">
                Law used: {authority.legalBasis[0].act}, {authority.legalBasis[0].section} ·{" "}
                <a href={authority.legalBasis[0].source} target="_blank" rel="noreferrer">source</a>
              </p>
            )}
          </aside>
        </main>
      )}

      {stage === "ready" && !letter && error && (
        <main className="drafting">
          <p className="error">The draft did not come back cleanly. Your facts are still here.</p>
          <div className="row">
            <button className="primary" onClick={() => draft(authorityId, facts, lang)}>Try again</button>
            <button className="ghost" onClick={() => { setStage("landing"); setUtterance(""); setFacts({}); setError(""); }}>Start over</button>
          </div>
        </main>
      )}
    </div>
  );
}

function letterText(l: Letter) {
  return [l.addressee, "", `Subject: ${l.subject}`, "", ...l.paragraphs, "", l.enclosures.length ? "Enclosures: " + l.enclosures.join(", ") : "", l.signoff, l.applicant].filter(Boolean).join("\n");
}

function addDaysLabel(date: string, days: number) {
  const m = String(date || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const m2 = String(date || "").match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  const base = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : m2 ? new Date(Date.UTC(+m2[3], +m2[2] - 1, +m2[1])) : new Date();
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10).split("-").reverse().join("/");
}

function formatDate(d: string) {
  if (!d) return "";
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return d;
}

function Evals() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/evals.json").then((r) => r.json()).then(setData).catch(() => setData({ error: true })); }, []);
  if (!data) return <div className="shell"><header className="top"><a className="brand" href="#/"><span className="mark">अ</span><span className="brandtext"><b>अर्ज़ी</b><i>arzi</i></span></a></header><main className="drafting"><div className="spinner" /></main></div>;
  if (data.error) return <div className="shell"><main className="drafting"><p>No eval run published yet.</p></main></div>;
  return (
    <div className="shell">
      <header className="top">
        <a className="brand" href="#/"><span className="mark">अ</span><span className="brandtext"><b>अर्ज़ी</b><i>arzi</i></span></a>
        <div className="topright"><a className="ghost" href="#/">← the desk</a></div>
      </header>
      <main className="evals">
        <h1>The same task, with and without the harness</h1>
        <p className="sub">{data.note}</p>
        <table className="scores">
          <thead><tr><th>Check</th><th>Plain prompt</th><th>Arzi</th></tr></thead>
          <tbody>
            {data.rows.map((r: any) => (
              <tr key={r.id}><td>{r.label}</td><td className={r.base >= 0.9 ? "good" : ""}>{Math.round(r.base * 100)}%</td><td className={r.arzi >= 0.9 ? "good" : ""}>{Math.round(r.arzi * 100)}%</td></tr>
            ))}
          </tbody>
        </table>
        <div className="evalmeta">
          <div><b>{data.cases}</b><span>cases</span></div>
          <div><b>{data.authorities}</b><span>grievance types</span></div>
          <div><b>{data.latency}s</b><span>median draft</span></div>
          <div><b>{data.attempts}</b><span>median drafts per letter</span></div>
        </div>
      </main>
    </div>
  );
}
