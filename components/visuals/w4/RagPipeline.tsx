"use client";
import { useEffect, useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const DOCS = [
  { id: "D1", t: "Library rules", text: "Late returns cost ₹2 per book per day, up to ₹100." },
  { id: "D2", t: "Library hours", text: "Open 8 AM to 10 PM on weekdays, 10 AM to 6 PM on Sundays." },
  { id: "D3", t: "Exam hall rules", text: "Laptops and phones must stay in your bag. Basic calculators are allowed." },
  { id: "D4", t: "Hostel Wi-Fi", text: "Connect to CAMPUS-NET with your roll number and portal password." },
  { id: "D5", t: "Canteen", text: "Meal coupons can be refunded within 7 days at the counter." },
  { id: "D6", t: "Sports", text: "The pool is closed on Mondays for cleaning." },
];
const QS = [
  { id: "fee", q: "What's the fine for returning a library book late?", hits: ["D1", "D2"], scores: [0.89, 0.61], noRag: "Usually around ₹5 per day, but it depends on the library.", rag: "₹2 per book per day, capped at ₹100.", cite: "D1" },
  { id: "calc", q: "Can I take a calculator into the exam hall?", hits: ["D3", "D2"], scores: [0.84, 0.42], noRag: "Most exams don't allow calculators, so leave it at home.", rag: "Yes. Basic calculators are allowed; laptops and phones must stay in your bag.", cite: "D3" },
  { id: "bus", q: "What time does the campus bus leave?", hits: ["D2", "D6"], scores: [0.38, 0.31], noRag: "The campus bus usually leaves every 30 minutes from 7 AM.", rag: "The library is open 8 AM to 10 PM, so the bus probably runs then too.", cite: "D2" },
] as const;
type Q = (typeof QS)[number]["id"];
const STAGES = ["question", "search", "prompt", "model", "answer"] as const;

export function RagPipelineVisual() {
  const [qid, setQid] = useState<Q>("fee");
  const [rag, setRag] = useState(false);
  const [ground, setGround] = useState(false);
  const [stage, setStage] = useState(STAGES.length - 1);
  const q = QS.find((x) => x.id === qid)!;
  const weak = q.scores[0] < 0.5;

  // Replay the pipeline whenever a setting changes, one stage at a time.
  const replay = () => setStage(0);
  useEffect(() => {
    if (stage >= STAGES.length - 1) return;
    const t = setTimeout(() => setStage((s) => s + 1), 550);
    return () => clearTimeout(t);
  }, [stage]);

  const at = (s: (typeof STAGES)[number]) => STAGES.indexOf(s) <= stage;
  const now = (s: (typeof STAGES)[number]) => STAGES[stage] === s && stage < STAGES.length - 1;
  const answer = !rag ? q.noRag : ground && weak ? "I couldn't find this in the documents I have. Try the transport office." : q.rag;
  const right = rag && (!weak || ground);
  const citeOk = rag && ground && !weak;
  const say = !rag
    ? "No retrieval: the model answers from memory. It sounds sure, but it has never seen your college's rules, so it guesses."
    : weak && !ground
      ? "Nothing relevant was found (best match only 0.38), but the model still stitched an answer together from an unrelated passage. That's a hallucination with a straight face."
      : weak
        ? "Nothing relevant scored high enough, and the rules allow “I don't know”. An honest miss beats a confident guess."
        : ground
          ? `It answered from ${q.cite} and cited it, so you can check the claim yourself.`
          : "Right answer, because the right passage was in the prompt. Turn on grounding rules to get a citation you can check.";
  return (
    <div className="viz">
      <VizHead
        title="watch a question go through RAG"
        how={<>Pick a question, then switch on{" "}
          <Tip tip="Search your own documents and paste the best passages into the prompt.">retrieval</Tip> and{" "}
          <Tip tip="Rules in the prompt: answer only from the passages, cite them, and say “I don't know” if they don't cover it.">grounding rules</Tip>. The pipeline replays each time.</>}
      />
      <Pick value={qid} set={(v) => { setQid(v); replay(); }} options={QS.map((x) => ({ id: x.id, label: x.q }))} />
      <div className="vx-row">
        <Toggle on={rag} set={(v) => { setRag(v); replay(); }}>retrieval</Toggle>
        <Toggle on={ground} set={(v) => { setGround(v); replay(); }}>grounding rules</Toggle>
      </div>
      <div className="vx-flow" aria-label="Pipeline stages">
        {[
          ["question", "❓ question", "from the user"],
          ["search", "🔎 search", rag ? "your documents" : "skipped"],
          ["prompt", "🧾 prompt", rag ? "question + passages" : "question only"],
          ["model", "🧠 LLM", "writes"],
          ["answer", "💬 answer", right ? "grounded" : "guess"],
        ].map(([id, label, sub], i) => (
          <span key={id} style={{ display: "contents" }}>
            {i > 0 && <span className="vx-arrow">→</span>}
            <div className={`vx-step vx-stage ${!at(id as (typeof STAGES)[number]) ? "off" : id === "search" && !rag ? "off" : id === "answer" ? (right ? "good" : "bad") : "on"} ${now(id as (typeof STAGES)[number]) ? "now" : ""}`}>{label}<small>{sub}</small></div>
          </span>
        ))}
      </div>
      <div className="vx-box">
        <span className="vx-h">your documents {rag && at("search") && <span className="faint">· similarity to the question</span>}</span>
        <div className="vx-docs">
          {DOCS.map((d) => {
            const k = (q.hits as readonly string[]).indexOf(d.id);
            const hit = rag && at("search") && k >= 0;
            const good = hit && q.scores[k] >= 0.5;
            return (
              <div key={d.id} className={`vx-doc ${hit ? (good ? "pick" : "warn") : rag && at("search") ? "dim" : ""}`}>
                {hit && <span className={`vx-pill ${good ? "good" : "warn"}`}>{q.scores[k].toFixed(2)}</span>}
                <b>{d.id} · {d.t}</b>{d.text}
              </div>
            );
          })}
        </div>
      </div>
      {at("prompt") && (
        <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>
          {ground && <span className="ok">{"Answer ONLY from the passages. Cite them like [D1]. If they don't cover it, say you don't know.\n\n"}</span>}
          {rag && <span className="key">{q.hits.map((h) => `[${h}] ${DOCS.find((d) => d.id === h)!.text}`).join("\n") + "\n\n"}</span>}
          {`Question: ${q.q}`}
        </pre>
      )}
      {at("answer") && (
        <div className={`vx-box ${right ? "good" : "bad"}`}>
          <span className="vx-h">answer <span className={`vx-pill ${right ? "good" : "bad"}`}>{right ? (weak ? "honest" : "correct") : "made up"}</span></span>
          <span>{answer} {citeOk && <span className="vx-pill">[{q.cite}]</span>}</span>
        </div>
      )}
      <Narrator k={`${qid}${rag}${ground}${stage === STAGES.length - 1}`} tone={stage < STAGES.length - 1 ? "info" : right ? "good" : "bad"}>{stage < STAGES.length - 1 ? "Running…" : say}</Narrator>
    </div>
  );
}
