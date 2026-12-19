"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const TECH = {
  none: {
    label: "search as typed", tip: "Send the user's words straight to search.",
    queries: ["and the pwd thing??"],
    results: [{ t: "Password rules for the student portal", s: 0.41, ok: false }, { t: "Hostel visiting hours", s: 0.22, ok: false }],
    say: "On its own, “and the pwd thing??” barely means anything. Search grabs something vaguely password-ish, from the wrong system.",
  },
  rewrite: {
    label: "rewrite", tip: "An LLM turns the latest message plus the chat so far into one clear, standalone question.",
    queries: ["How do I find or reset the hostel Wi-Fi password?"],
    results: [{ t: "Hostel Wi-Fi: log in with roll number + portal password", s: 0.86, ok: true }, { t: "Resetting your portal password", s: 0.74, ok: true }],
    say: "Using the chat so far, the vague follow-up became a full question. Both top results are now about the hostel Wi-Fi.",
  },
  multi: {
    label: "multi-query", tip: "Generate several phrasings, search with each, and merge the results. Better recall.",
    queries: ["hostel Wi-Fi password", "forgot CAMPUS-NET login", "reset portal password for Wi-Fi"],
    results: [{ t: "Hostel Wi-Fi: log in with roll number + portal password", s: 0.88, ok: true }, { t: "Resetting your portal password", s: 0.81, ok: true }, { t: "CAMPUS-NET troubleshooting", s: 0.77, ok: true }],
    say: "Three phrasings catch three useful passages, including one (“CAMPUS-NET troubleshooting”) that a single query missed. Cost: three searches instead of one.",
  },
  hyde: {
    label: "HyDE", tip: "Hypothetical Document Embeddings: let the LLM write a plausible answer, then search with that. Answers look like documents.",
    queries: ["(draft answer) “Connect to the hostel network and sign in with your roll number and the password you use for the student portal. To reset it…”"],
    results: [{ t: "Hostel Wi-Fi: log in with roll number + portal password", s: 0.91, ok: true }, { t: "Resetting your portal password", s: 0.79, ok: true }],
    say: "The draft might be wrong in its details, and that's fine: it's never shown to the user. It just reads like the real passage, so it lands right next to it.",
  },
  stepback: {
    label: "step-back", tip: "Ask a broader question first to fetch the background, then the specific one.",
    queries: ["How does login work for campus networks?", "Hostel Wi-Fi password"],
    results: [{ t: "Campus accounts: one login for portal, Wi-Fi and library", s: 0.84, ok: true }, { t: "Hostel Wi-Fi: log in with roll number + portal password", s: 0.83, ok: true }],
    say: "The broad question pulls in the general rule (one account for everything), which helps explain the specific answer.",
  },
} as const;
type T = keyof typeof TECH;

export function QueryRewriteVisual() {
  const [t, setT] = useState<T>("none");
  const x = TECH[t];
  return (
    <div className="viz">
      <VizHead
        title="fix the question before searching"
        how={<>The user's last message is vague. Pick a{" "}
          <Tip tip="Using an LLM to improve what you search for, before the search runs.">query augmentation</Tip> technique and see what actually gets searched.</>}
      />
      <div className="vx-box" style={{ display: "grid", gap: 6 }}>
        <span className="vx-h">chat so far</span>
        <div className="vx-bubble me">I just moved into the hostel. How do I get online?</div>
        <div className="vx-bubble bot">Connect to CAMPUS-NET and sign in with your roll number.</div>
        <div className="vx-bubble me">and the pwd thing??</div>
      </div>
      <Pick value={t} set={setT} options={(Object.keys(TECH) as T[]).map((k) => ({ id: k, label: TECH[k].label }))} />
      <p className="faint" style={{ margin: 0, fontSize: ".82rem" }}><b>{x.label}:</b> {x.tip}</p>
      <div className="vx-flow">
        <div className="vx-step on">user message<small>“and the pwd thing??”</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${t === "none" ? "off" : "on"}`}>🧠 LLM<small>{t === "none" ? "skipped" : `${x.queries.length} quer${x.queries.length > 1 ? "ies" : "y"}`}</small></div>
        <span className="vx-arrow">→</span>
        <div className="vx-step">🔎 search<small>{x.queries.length}×</small></div>
      </div>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">what gets searched</span>
          {x.queries.map((s, i) => <code key={i} className="vx-doc" style={{ display: "block", fontSize: ".74rem" }}>{s}</code>)}
        </div>
        <div className="vx-box">
          <span className="vx-h">top results</span>
          {x.results.map((r) => (
            <div key={r.t} className={`vx-check ${r.ok ? "ok" : "no"}`}><span className="mk">{r.ok ? "✓" : "✗"}</span><span>{r.t} <span className="mono faint">{r.s.toFixed(2)}</span></span></div>
          ))}
        </div>
      </div>
      <Narrator k={t} tone={t === "none" ? "bad" : "good"}>{x.say}</Narrator>
    </div>
  );
}
