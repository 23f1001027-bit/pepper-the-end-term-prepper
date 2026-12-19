"use client";
import { useState } from "react";

const OUTPUTS = [
  { text: '{"label": "GOOD"}', ok: true, why: "valid JSON, allowed value" },
  { text: "The sentiment is GOOD.", ok: false, why: "prose, not JSON" },
  { text: '{"label": "Positive"}', ok: false, why: "\"Positive\" isn't in the enum" },
  { text: '{"label": "NEUTRAL"}', ok: true, why: "valid JSON, allowed value" },
];

export function LlmVisual() {
  const [i, setI] = useState(0);
  const o = OUTPUTS[i];
  return (
    <div className="viz viz-llm">
      <div className="msgs">
        <div className="msg sys"><span className="mono role">system</span>Classify the user's text as GOOD, BAD or NEUTRAL. Reply as JSON.</div>
        <div className="msg user"><span className="mono role">user</span>6hvTSEGJDh1Ah3bqRX1lY3 K syACud…</div>
        <div className="msg asst"><span className="mono role">assistant</span>{o.text}</div>
      </div>
      <div className="gate">
        <div className="mono gate-h">your code: validate against schema</div>
        <code className="gate-schema">{`{"label": enum["GOOD","BAD","NEUTRAL"]}`}</code>
        <div className={`gate-verdict ${o.ok ? "ok" : "bad"}`}>{o.ok ? "✓ accepted" : "✗ rejected → retry / fallback"} <span className="faint">({o.why})</span></div>
      </div>
      <button className="btn sm ghost" onClick={() => setI((x) => (x + 1) % OUTPUTS.length)}>↻ ask again (LLMs vary)</button>
    </div>
  );
}
