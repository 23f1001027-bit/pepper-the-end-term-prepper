"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const WORKERS = [
  { name: "api/", good: '{"file":"api/auth.py","line":42,"issue":"token never expires","evidence":"exp = None"}', vague: "Done! Auth looks fine 👍" },
  { name: "db/", good: '{"file":"db/query.py","line":17,"issue":"SQL built by string +","evidence":"\\"... WHERE id=\\" + uid"}', vague: "Reviewed db, a few small things." },
  { name: "ui/", good: '{"file":"ui/form.js","line":88,"issue":"no input length check","evidence":"maxlength missing"}', vague: "UI is good overall!" },
  { name: "tests/", good: '{"file":"tests/test_pay.py","line":301,"issue":"assert always true","evidence":"assert True"}', vague: "Tests pass ✅" },
];

export function FanOutVisual() {
  const [mode, setMode] = useState<"self" | "sub">("sub");
  const [json, setJson] = useState(true);
  const [spot, setSpot] = useState(false);
  const parentCtx = mode === "self" ? 96 : json ? 14 : 8;
  // Worker 4 made up a line number (test file has 120 lines). Only a spot-check catches it.
  const found = mode === "self" ? 2 : json ? 3 : 0;
  const fake = mode === "sub" && json && !spot;
  return (
    <div className="viz">
      <VizHead
        title="fan out, fan in"
        how={<>Review 4 folders (~200 KB of code and logs). Do it all in the parent, or hand each folder to a{" "}
          <Tip tip="A worker agent the parent starts for one bounded job. It has its own fresh context and sends back only a short result.">sub-agent</Tip>. Then change what the workers send back.</>}
      />
      <Pick value={mode} set={setMode} options={[{ id: "self", label: "parent reads everything" }, { id: "sub", label: "4 sub-agents, 1 folder each" }]} />
      {mode === "sub" && (
        <div className="vx-cols">
          <Toggle on={json} set={setJson}>workers return fixed JSON with evidence</Toggle>
          <Toggle on={spot} set={setSpot}>parent spot-checks findings against the code</Toggle>
        </div>
      )}
      {mode === "sub" && (
        <div className="vx-docs">
          {WORKERS.map((w, i) => (
            <div key={w.name} className={`vx-doc ${!json ? "warn" : i === 3 && spot ? "bad" : "pick"}`}>
              <b>🌿 worker · {w.name}</b>
              <span className="mono" style={{ fontSize: ".66rem", wordBreak: "break-all" }}>{json ? w.good : w.vague}</span>
              {i === 3 && json && spot && <span className="vx-pill bad">line 301? file has 120 lines</span>}
            </div>
          ))}
        </div>
      )}
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">parent's context</span>
          <div className="vx-meter" style={{ ["--c" as string]: parentCtx > 70 ? "var(--red)" : "var(--green)" }}><i style={{ width: `${parentCtx}%` }} /></div>
          <small className="faint">{mode === "self" ? "every log line and file is in here" : "only the goal + 4 short results"}</small>
        </div>
        <div className={`vx-box ${found === 3 && !fake ? "good" : "bad"}`}>
          <span className="vx-h">real issues in the final report</span>
          <span className="vx-big">{found}/3{fake ? " + 1 fake" : ""}</span>
        </div>
      </div>
      <Narrator k={`${mode}${json}${spot}`} tone={found === 3 && !fake ? "good" : "bad"}>
        {mode === "self" ? "200 KB of noise in one context: the parent forgets the first folders by the time it reaches the last. It finds only 2 of the 3 real issues."
          : !json ? "“Done! Looks good 👍” can't be merged or checked. The parent has nothing to verify, so the report is empty. Ask for structure and evidence, not confidence."
          : !spot ? "Clean context, structured results… but the tests/ worker invented a line number, and the parent passed it on as fact."
          : "The parent kept a tiny context, merged structured results, and caught the made-up finding by checking it. 3 real issues, 0 fake."}
      </Narrator>
    </div>
  );
}
