"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "./ui";

const REPLIES = [
  { id: "good", label: "clean", text: '{"vendor": "Asha Traders", "amount": 4500, "currency": "INR", "date": "2026-10-14"}' },
  { id: "chatty", label: "chatty", text: 'Sure! Here is the data:\n{"vendor": "Asha Traders", "amount": 4500, "currency": "INR", "date": "2026-10-14"}' },
  { id: "string", label: "number as text", text: '{"vendor": "Asha Traders", "amount": "4,500", "currency": "INR", "date": "2026-10-14"}' },
  { id: "missing", label: "missing field", text: '{"vendor": "Asha Traders", "amount": 4500, "date": "2026-10-14"}' },
  { id: "negative", label: "weird value", text: '{"vendor": "Asha Traders", "amount": -4500, "currency": "INR", "date": "2026-14-10"}' },
] as const;
type Id = (typeof REPLIES)[number]["id"];

export function SchemaCheckVisual() {
  const [pick, setPick] = useState<Id>("chatty");
  const [strict, setStrict] = useState(false);
  // Strict structured-output mode: the API only lets the model emit JSON that fits the schema's shape.
  const shapeOnly = (id: Id): Id => (strict && (id === "chatty" || id === "string" || id === "missing") ? "good" : id);
  const eff = shapeOnly(pick);
  const text = REPLIES.find((r) => r.id === eff)!.text;
  let data: Record<string, unknown> | null = null;
  try { data = JSON.parse(text); } catch { data = null; }
  const parse = data !== null;
  const fields = parse && ["vendor", "amount", "currency", "date"].every((k) => k in data!);
  const types = fields && typeof data!.amount === "number" && typeof data!.vendor === "string";
  const values = types && (data!.amount as number) > 0 && /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(String(data!.date));
  const checks = [
    { label: "parses as JSON", ok: parse, tip: "json.loads(reply) works: no extra words around it." },
    { label: "has every required field", ok: fields, tip: "vendor, amount, currency and date are all there." },
    { label: "right types", ok: types, tip: "amount is a number, not the text “4,500”." },
    { label: "values make sense", ok: values, tip: "Your own rules: amount > 0, date is a real YYYY-MM-DD. A schema's shape can't catch everything." },
  ];
  const firstFail = checks.findIndex((c) => !c.ok);
  const say = firstFail === -1
    ? "Passed every check, so your code can safely use it."
    : firstFail === 3
      ? `The shape is perfect, ${strict ? "which strict mode guarantees, " : ""}but the values are nonsense: a negative amount and month 14. Shape checks can't see that; your own validation (for example, Pydantic rules) must, and then retry or flag it.`
      : `Fails at “${checks[firstFail].label}”. ${strict ? "" : "Turning on strict structured output would make the API enforce the shape for you."}`;
  return (
    <div className="viz">
      <VizHead
        title="does the reply fit the schema?"
        how={<>Pick a reply the model might give, then try{" "}
          <Tip tip="Many APIs accept a JSON Schema and constrain the model so it can only produce JSON in that shape.">strict structured output</Tip>.</>}
      />
      <Pick value={pick} set={setPick} options={REPLIES.map((r) => ({ id: r.id, label: r.label }))} />
      <Toggle on={strict} set={setStrict}>strict structured output (API enforces the schema's shape)</Toggle>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">schema (what was asked for)</span>
          <pre className="vx-code">{`vendor:   string
amount:   number
currency: "INR" | "USD"
date:     string (YYYY-MM-DD)`}</pre>
        </div>
        <div className="vx-box">
          <span className="vx-h">model reply {strict && eff !== pick && <span className="vx-pill good">shape fixed by API</span>}</span>
          <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>{text}</pre>
        </div>
      </div>
      <div className="vx-box">
        {checks.map((c, i) => {
          const state = firstFail === -1 || i < firstFail ? "ok" : i === firstFail ? "no" : "skip";
          return <div key={c.label} className={`vx-check ${state}`}><span className="mk">{state === "ok" ? "✓" : state === "no" ? "✗" : "·"}</span><Tip tip={c.tip}>{c.label}</Tip></div>;
        })}
      </div>
      <Narrator k={`${pick}${strict}`} tone={firstFail === -1 ? "good" : "bad"}>{say}</Narrator>
    </div>
  );
}
