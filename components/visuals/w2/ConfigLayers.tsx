"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

const KEYS = ["port", "debug", "log_level", "api_key"] as const;
type Key = (typeof KEYS)[number];
const LAYERS: { id: string; name: string; tip: string; vals: Partial<Record<Key, string>> }[] = [
  { id: "defaults", name: "defaults (in code)", tip: "Safe fallback values written in the program itself.", vals: { port: "8000", debug: "false", log_level: "info" } },
  { id: "yaml", name: "config.yaml", tip: "A settings file committed to the repo, shared by everyone.", vals: { port: "8080", log_level: "debug" } },
  { id: "dotenv", name: ".env file", tip: "A local, never-committed file for your own machine's settings and secrets.", vals: { debug: "true", api_key: "dev-key-123" } },
  { id: "env", name: "environment variables", tip: "Values set by the shell or the hosting platform, like APP_PORT=9000.", vals: { port: "9000", api_key: "prod-key-xyz" } },
  { id: "cli", name: "command-line flag", tip: "Something typed when starting the app, like --log-level warning. Usually the strongest.", vals: { log_level: "warning" } },
];

export function ConfigLayersVisual() {
  const [on, setOn] = useState<Record<string, boolean>>({ defaults: true, yaml: true, dotenv: true, env: false, cli: false });
  const [last, setLast] = useState<string | null>(null);
  const active = LAYERS.filter((l) => on[l.id]);
  const winner = (k: Key) => [...active].reverse().find((l) => l.vals[k] !== undefined);
  const missing = KEYS.filter((k) => !winner(k));

  const lastLayer = LAYERS.find((l) => l.id === last);
  const say = missing.length
    ? `Nothing sets ${missing.join(", ")}. A well-built app checks this at startup and refuses to run with a clear error, instead of failing on the first real request.`
    : lastLayer
      ? on[lastLayer.id]
        ? `${lastLayer.name} is on. For each key it sets, it beats every layer above it in the table: ${Object.keys(lastLayer.vals).join(", ")} now come${Object.keys(lastLayer.vals).length === 1 ? "s" : ""} from here unless a stronger layer also sets ${Object.keys(lastLayer.vals).length === 1 ? "it" : "them"}.`
        : `${lastLayer.name} is off, so each key falls back to the next weaker layer that sets it.`
      : "Each row is a layer, weakest at the top. For every key, the lowest switched-on layer that sets it wins (highlighted).";

  return (
    <div className="viz">
      <VizHead
        title="which setting wins?"
        how={<>Switch layers on and off. For each key, the strongest layer that sets it wins. Try turning off the{" "}
          <Tip tip="The .env file holds the API key on a laptop; on a server, an environment variable usually provides it.">.env</Tip> file.</>}
      />
      <div className="vx-table-wrap">
        <table className="vx-table">
          <thead>
            <tr><th>layer (weak → strong)</th>{KEYS.map((k) => <th key={k}>{k}</th>)}</tr>
          </thead>
          <tbody>
            {LAYERS.map((l) => (
              <tr key={l.id} className={on[l.id] ? "" : "off"}>
                <td>
                  <label className="switch" style={{ fontSize: ".8rem" }}>
                    <input type="checkbox" checked={on[l.id]} onChange={(e) => { setOn((o) => ({ ...o, [l.id]: e.target.checked })); setLast(l.id); }} />
                    <span className="switch-ui" aria-hidden />
                    <Tip tip={l.tip}>{l.name}</Tip>
                  </label>
                </td>
                {KEYS.map((k) => {
                  const v = l.vals[k];
                  const w = on[l.id] && winner(k)?.id === l.id;
                  return <td key={k} className={`mono ${v === undefined ? "none" : w ? "win" : on[l.id] ? "lost" : ""}`}>{v ?? "·"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={`vx-box ${missing.length ? "bad" : "good"}`}>
        <span className="vx-h">final settings the app starts with</span>
        <pre className="vx-code">
          {missing.length
            ? `ValidationError: ${missing.map((k) => `${k} is required`).join("; ")}\n→ app refuses to start`
            : KEYS.map((k) => `${k.padEnd(10)}= ${winner(k)!.vals[k]}   # from ${winner(k)!.name}`).join("\n")}
        </pre>
      </div>
      <Narrator k={`${JSON.stringify(on)}`} tone={missing.length ? "bad" : "info"}>{say}</Narrator>
    </div>
  );
}
