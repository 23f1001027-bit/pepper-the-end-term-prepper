"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

type Host = "pages" | "workers" | "spaces" | "bot";
const HOSTS: Record<Host, { name: string; kind: string; url: string; cmd: string }> = {
  pages: { name: "Cloudflare Pages", kind: "files, served as they are", url: "https://my-site.pages.dev", cmd: "npx wrangler pages deploy ./site" },
  workers: { name: "Cloudflare Workers", kind: "a small function that answers requests", url: "https://my-api.me.workers.dev", cmd: "npx wrangler deploy" },
  spaces: { name: "Hugging Face Spaces", kind: "a Python app with buttons and boxes", url: "https://huggingface.co/spaces/me/my-app", cmd: "hf upload me/my-app app.py --repo-type space" },
  bot: { name: "Telegram bot", kind: "an account run by code", url: "https://t.me/my_helper_bot", cmd: "/newbot   (sent to @BotFather)" },
};
const JOBS: { id: string; label: string; host: Host; why: string }[] = [
  { id: "cv", label: "My CV page: HTML and CSS only", host: "pages", why: "Nothing to work out on each visit, so just hand over the files." },
  { id: "sum", label: "An API: send numbers, get JSON back", host: "workers", why: "There's a new answer for every request, but only a little code. No server for you to look after." },
  { id: "demo", label: "Let friends try my Python model", host: "spaces", why: "Gradio wraps one Python function in a page with input boxes, and gives it an API too." },
  { id: "remind", label: "Answer people inside their chat app", host: "bot", why: "People already have the chat open. The bot's token decides who controls it, so keep it as secret as a password." },
];

export function HostPickerVisual() {
  const [job, setJob] = useState("cv");
  const [picks, setPicks] = useState<Record<string, Host>>({});
  const j = JOBS.find((x) => x.id === job)!;
  const p = picks[job];
  const ok = p === j.host;
  const score = JOBS.filter((x) => picks[x.id] === x.host).length;
  return (
    <div className="viz">
      <VizHead
        title="where should it live?"
        how={<>Pick something you made, then choose a home for it. The question to ask: does it need to{" "}
          <Tip tip="Static = the same files for everyone. If the answer changes with each request, some code has to run somewhere.">run code for every visitor</Tip>, or just hand out files?</>}
      />
      <Pick value={job} set={setJob} options={JOBS.map((x) => ({ id: x.id, label: `${picks[x.id] === x.host ? "✓ " : ""}${x.label}` }))} />
      <div className="vx-docs">
        {(Object.keys(HOSTS) as Host[]).map((h) => (
          <button key={h} type="button" className={`vx-doc ${p === h ? (ok ? "pick" : "bad") : ""}`} aria-pressed={p === h} style={{ textAlign: "left", font: "inherit", fontSize: ".78rem", color: "inherit" }}
            onClick={() => setPicks((s) => ({ ...s, [job]: h }))}>
            <b>{HOSTS[h].name}</b>{HOSTS[h].kind}
          </button>
        ))}
      </div>
      {ok && <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>{p === "bot" ? "" : "$ "}{HOSTS[p].cmd}{"\n"}<span className="ok">live at {HOSTS[p].url}</span></pre>}
      <Narrator k={`${job}${p}`} tone={!p ? "info" : ok ? "good" : "bad"}>
        {!p ? "Where would you put this one?"
          : ok ? `${j.why}${score === 4 ? " That's all four homes matched." : ""}`
          : p === "pages" ? "Pages is at its best handing out finished files. This job needs something running behind it."
          : p === "bot" ? "A bot lives inside a chat. This one needs its own web address."
          : j.host === "pages" ? "That would work, but it's more than you need. No code has to run for a page that never changes."
          : j.host === "bot" ? "That could be the brain behind it, but people would have to leave their chat to use it."
          : p === "spaces" ? "It could do it, but a free Space naps when nobody visits, and you'd be starting a whole Python app for a few lines of maths."
          : "A Worker is built for small, quick functions. A Python model with a ready-made page fits better elsewhere."}
      </Narrator>
    </div>
  );
}
