"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "./ui";

const MODELS = [
  { id: "openai/gpt-4.1-mini", where: "OpenAI's servers", key: "OPENAI_API_KEY", ms: 900, cost: 0.0004, down: false },
  { id: "anthropic/claude-haiku-4-5", where: "Anthropic's servers", key: "ANTHROPIC_API_KEY", ms: 800, cost: 0.0009, down: true },
  { id: "gemini/gemini-2.5-flash", where: "Google's servers", key: "GEMINI_API_KEY", ms: 700, cost: 0.0003, down: false },
  { id: "ollama/llama3.2", where: "your own laptop", key: "(no key needed)", ms: 2400, cost: 0, down: false },
] as const;
type M = (typeof MODELS)[number]["id"];

export function GatewayVisual() {
  const [model, setModel] = useState<M>(MODELS[0].id);
  const [outage, setOutage] = useState(false);
  const [fallback, setFallback] = useState(false);
  const m = MODELS.find((x) => x.id === model)!;
  const failed = outage && m.down;
  const used = failed && fallback ? MODELS[0] : m;
  const ok = !failed || fallback;
  return (
    <div className="viz">
      <VizHead
        title="one line of code, many providers"
        how={<>Change the model string. A{" "}
          <Tip tip="A gateway (like LiteLLM) gives every provider the same function call, so your code doesn't change when you switch.">gateway</Tip> routes the same call, and a{" "}
          <Tip tip="Tracing tools (like LangSmith or Langfuse) log each call's input, output, tokens, time and cost so you can debug and compare.">trace</Tip> records what happened.</>}
      />
      <Pick value={model} set={setModel} mono options={MODELS.map((x) => ({ id: x.id, label: x.id }))} />
      <div className="vx-row">
        <Toggle on={outage} set={setOutage}>simulate an outage at Anthropic</Toggle>
        <Toggle on={fallback} set={setFallback}>fallback to another model</Toggle>
      </div>
      <pre className="vx-code">
        {"from litellm import completion\n\nreply = completion(\n    model="}<span className="hl">{`"${model}"`}</span>{",\n    messages=[{\"role\": \"user\", \"content\": \"Summarise this ticket\"}],"}
        {fallback ? <span className="ok">{`\n    fallbacks=["${MODELS[0].id}"],`}</span> : null}
        {"\n)"}
      </pre>
      <div className="vx-flow">
        <div className="vx-step on">your code<small>same every time</small></div>
        <span className="vx-arrow">→</span>
        <div className="vx-step">gateway<small>reads the prefix</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${failed ? "bad" : "good"}`}>{m.where}<small>{failed ? "503 unavailable" : m.key}</small></div>
        {failed && fallback && <><span className="vx-arrow">→</span><div className="vx-step good">{MODELS[0].where}<small>fallback</small></div></>}
      </div>
      <div className="vx-box">
        <span className="vx-h">trace</span>
        <div className="vx-table-wrap">
          <table className="vx-table">
            <thead><tr><th>model</th><th>status</th><th>tokens in/out</th><th>time</th><th>cost</th></tr></thead>
            <tbody>
              {failed && <tr><td className="mono">{m.id}</td><td><span className="vx-pill bad">error</span></td><td className="mono">—</td><td className="mono">30 s</td><td className="mono">$0</td></tr>}
              {ok && <tr><td className="mono">{used.id}</td><td><span className="vx-pill good">ok</span></td><td className="mono">412 / 96</td><td className="mono">{(used.ms / 1000).toFixed(1)} s</td><td className="mono">{used.cost ? `$${used.cost.toFixed(4)}` : "free*"}</td></tr>}
            </tbody>
          </table>
        </div>
        <span className="faint" style={{ fontSize: ".72rem" }}>Illustrative numbers. *Local models cost electricity and your hardware's time, not per token.</span>
      </div>
      <Narrator k={`${model}${outage}${fallback}`} tone={ok ? "good" : "bad"}>
        {failed && !fallback
          ? "The provider is down and nothing catches it, so your app shows an error. The trace makes the cause obvious."
          : failed
            ? "The first call failed, the gateway tried the fallback, and the user never noticed. Both attempts show up in the trace."
            : m.id.startsWith("ollama")
              ? "Same code, but the request never leaves your machine: private and free per call, but slower on a laptop."
              : `Only the model string changed. The gateway picked the right endpoint and used ${m.key} from your environment.`}
      </Narrator>
    </div>
  );
}
