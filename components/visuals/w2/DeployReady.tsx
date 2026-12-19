"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Opt = "deps" | "host" | "port" | "secret" | "disk";
const OPTS: { id: Opt; bad: string; good: string; tip: string }[] = [
  { id: "deps", bad: "no requirements / lock file", good: "requirements committed", tip: "The platform builds a fresh copy of your app. Without a package list it can't install anything." },
  { id: "host", bad: 'host="127.0.0.1"', good: 'host="0.0.0.0"', tip: "127.0.0.1 only accepts connections from inside the same machine. 0.0.0.0 accepts them from outside too." },
  { id: "port", bad: "port=8000 (fixed)", good: 'port=int(os.environ["PORT"])', tip: "Platforms pick the port and pass it in the PORT environment variable." },
  { id: "secret", bad: 'API_KEY = "sk-live-…" in code', good: "API_KEY from platform settings", tip: "Platforms have a settings page for secrets; they arrive as environment variables." },
  { id: "disk", bad: "saves uploads to ./uploads", good: "saves uploads to a database", tip: "Many platforms wipe the app's own disk whenever it restarts or redeploys." },
];

export function DeployReadyVisual() {
  const [good, setGood] = useState<Record<Opt, boolean>>({ deps: true, host: false, port: false, secret: false, disk: false });
  const [last, setLast] = useState<Opt | null>(null);
  const lines: { t: string; c?: "ok" | "err" | "warn" }[] = [{ t: "==> Cloning repository… done" }];
  let failed: string | null = null;
  if (!good.deps) { lines.push({ t: "==> Installing packages… ModuleNotFoundError: No module named 'fastapi'", c: "err" }); failed = "build"; }
  else {
    lines.push({ t: "==> Installing packages… done", c: "ok" });
    lines.push({ t: "==> Starting: uvicorn main:app" });
    if (!good.host || !good.port) {
      lines.push({ t: `==> Waiting for the app on $PORT=10000 … ${!good.port ? "app is listening on 8000 instead" : "app only listens on 127.0.0.1"}`, c: "err" });
      lines.push({ t: "==> No open port detected. Deploy failed.", c: "err" });
      failed = "port";
    } else {
      lines.push({ t: "==> App answered on 0.0.0.0:10000", c: "ok" });
      lines.push({ t: "==> Live at https://my-api.onrender.com ✓", c: "ok" });
      if (!good.secret) lines.push({ t: "⚠ The API key is in a public repo: anyone can copy it", c: "warn" });
      if (!good.disk) lines.push({ t: "⚠ Uploaded files will disappear at the next restart", c: "warn" });
    }
  }
  const warns = !failed && (!good.secret || !good.disk);
  const o = OPTS.find((x) => x.id === last);
  const say = failed === "build"
    ? "The platform starts from a clean machine. With no package list, it can't install FastAPI, so the build stops before the app even starts."
    : failed === "port"
      ? "The build worked, but the platform couldn't reach the app. It expects the app on its chosen PORT and on 0.0.0.0. Fix both and the deploy goes live."
      : warns
        ? "It's live, but with time bombs: a leaked key and files that won't survive a restart. Fix the remaining switches."
        : o ? `All good: live, secrets safe, data kept. (${o.good} was the last fix.)` : "All good: live, secrets safe, data kept.";

  return (
    <div className="viz">
      <VizHead
        title="will it survive a deploy?"
        how={<>Flip each choice in your app from the risky version to the{" "}
          <Tip tip="What hosting platforms like Render, Railway or Hugging Face Spaces expect.">platform-friendly</Tip> one, and read the deploy log.</>}
      />
      <div className="vx-cols">
        {OPTS.map((x) => (
          <label key={x.id} className={`vx-box ${good[x.id] ? "good" : "warn"}`} style={{ cursor: "pointer" }}>
            <span className="switch">
              <input type="checkbox" checked={good[x.id]} onChange={(e) => { setGood((g) => ({ ...g, [x.id]: e.target.checked })); setLast(x.id); }} />
              <span className="switch-ui" aria-hidden />
              <span className="mono" style={{ fontSize: ".78rem" }}>{good[x.id] ? x.good : x.bad}</span>
            </span>
            <span className="faint" style={{ fontSize: ".78rem" }}>{x.tip}</span>
          </label>
        ))}
      </div>
      <pre className="vx-log" aria-live="polite">
        {lines.map((l, i) => <span key={i} className={l.c === "err" ? "err" : l.c === "warn" ? "warn" : ""}>{l.t}</span>)}
      </pre>
      <Narrator k={JSON.stringify(good)} tone={failed ? "bad" : warns ? "info" : "good"}>{say}</Narrator>
    </div>
  );
}
