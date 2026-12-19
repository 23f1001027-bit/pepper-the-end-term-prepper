"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const COMMITS = [
  { id: "a1f3", msg: "add app.py", diff: "+ print(\"hello\")" },
  { id: "b7c9", msg: "connect to the weather API", diff: "+ API_KEY = \"sk-live-93xQ7pLm\"" },
  { id: "d24e", msg: "remove key, oops", diff: "- API_KEY = \"sk-live-93xQ7pLm\"\n+ API_KEY = os.environ[\"API_KEY\"]" },
];

type Step = "start" | "latest" | "search" | "show";
const FIXES = [
  { t: "Delete the line again and push", ok: false, why: "It's already deleted in the latest commit — and commit b7c9 still holds the key. Deleting doesn't reach the past." },
  { t: "Make the repo private", ok: false, why: "Helpful later, but if it was public even briefly, bots may already have copied the key. Hiding it doesn't un-leak it." },
  { t: "Revoke the key and make a new one", ok: true, why: "Yes. Once the old key stops working, the leak is harmless. Then clean the history and add .env to .gitignore." },
];

export function GitHistoryVisual() {
  const [step, setStep] = useState<Step>("start");
  const [fix, setFix] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const go = (s: Step) => { setStep(s); setN((x) => x + 1); };
  const hit = step === "search" || step === "show";

  return (
    <div className="viz viz-githist">
      <VizHead
        title="deleting isn't forgetting"
        how={<>Someone committed an API key, then deleted it. Click the three buttons in order and see if the key is really gone.</>}
      />
      <div className="timeline">
        {COMMITS.map((c, i) => (
          <div key={c.id} className={`tl-commit ${hit && i === 1 ? "is-hit" : ""} ${step === "latest" && i === 2 ? "head" : ""}`}>
            <span className="tl-dot" aria-hidden />
            <span className="mono tl-id">{c.id}</span>
            <span className="tl-msg">{c.msg}</span>
            {i === 2 && <span className="tag sm outline">latest</span>}
            {hit && i === 1 && <span className="tag sm red">key added here</span>}
          </div>
        ))}
      </div>
      <div className="row">
        <button className="btn sm ghost" onClick={() => go("latest")}>1 · look at the latest files</button>
        <button className="btn sm yellow mono" onClick={() => go("search")}>2 · git log -S "sk-live"</button>
        <button className="btn sm pink mono" onClick={() => go("show")}>3 · git show b7c9</button>
      </div>
      <pre className="git-log" key={step}>
        {step === "start" && "$ (pick a button above)"}
        {step === "latest" && "$ cat app.py\nAPI_KEY = os.environ[\"API_KEY\"]\n\n(no key in sight…)"}
        {step === "search" && "$ git log -S \"sk-live\" --oneline\nd24e remove key, oops\nb7c9 connect to the weather API"}
        {step === "show" && `$ git show b7c9\ncommit b7c9  connect to the weather API\n${COMMITS[1].diff}`}
      </pre>
      <Narrator k={n} tone={step === "show" ? "bad" : "info"}>
        {step === "start" && "Three commits. The last one says it removed the key. Is it safe?"}
        {step === "latest" && "The current version of the file looks clean. This is all a casual visitor sees…"}
        {step === "search" && <>…but <Tip tip="git log -S searches every commit for ones where this text was added or removed.">git log -S</Tip> searches the whole history, and finds two commits that touched the key: where it was added, and where it was removed.</>}
        {step === "show" && "And git show prints that old commit in full — key included. Anyone who can see the repo can do this. GA1's Git forensics question was exactly this hunt."}
      </Narrator>
      {step === "show" && (
        <div className="fixes">
          <div className="viz-label mono">So what's the right first move?</div>
          <div className="attempts">
            {FIXES.map((f, i) => (
              <button key={f.t} className={`scenario ${fix === i ? (f.ok ? "on" : "on bad") : ""}`} onClick={() => setFix(i)}>{f.t}</button>
            ))}
          </div>
          {fix !== null && <Narrator k={`fix-${fix}`} tone={FIXES[fix].ok ? "good" : "bad"}>{FIXES[fix].why}</Narrator>}
        </div>
      )}
    </div>
  );
}
