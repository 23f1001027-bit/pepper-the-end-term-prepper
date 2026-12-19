"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "./ui";

type Part = "task" | "context" | "format" | "example" | "rules";
const PARTS: { id: Part; label: string; tip: string; text: string }[] = [
  { id: "task", label: "clear task", tip: "Say exactly what to do, with a verb: classify, extract, summarise.", text: "Classify the sentiment of the customer review below." },
  { id: "context", label: "context", tip: "Background the model can't guess: who the users are, what the product is.", text: "Reviews are for our food-delivery app. Late delivery counts as a complaint." },
  { id: "format", label: "output format", tip: "Tell it the exact shape of the answer so code can read it.", text: 'Reply as JSON: {"sentiment": "positive" | "negative" | "mixed", "reason": string}' },
  { id: "example", label: "one example", tip: "A worked example (one-shot). Examples often teach format and tone better than rules.", text: 'Example → review: "Tasty but 40 min late" → {"sentiment": "mixed", "reason": "good food, late"}' },
  { id: "rules", label: "rules", tip: "Constraints: length, what to do when unsure, what never to do.", text: "Keep reason under 8 words. If unsure, use \"mixed\". No text outside the JSON." },
];
const REVIEW = "Biryani was great, but the rider called me five times and it came cold.";

function reply(on: Record<Part, boolean>): string {
  if (!on.task) return "What a vivid review! It sounds like the biryani itself was delicious. Riders often call when they can't find the address, so it may help to add landmarks…";
  if (!on.format) return on.context
    ? "The sentiment is mostly negative. The customer liked the biryani, but the delivery was cold and the rider kept calling, which is a delivery complaint."
    : "The sentiment of this review is mixed to negative. The reviewer enjoyed the biryani but was unhappy with the temperature of the food and the phone calls.";
  const label = on.context || on.example ? "mixed" : "Negative";
  const reason = on.rules ? "great food, cold, too many calls" : "The customer liked the taste of the biryani but was unhappy that it arrived cold and the rider called repeatedly.";
  const json = `{"sentiment": "${label}", "reason": "${reason}"}`;
  return on.rules ? json : `Sure! Here is the JSON you asked for:\n${json}\nLet me know if you need anything else.`;
}

export function PromptBuilderVisual() {
  const [on, setOn] = useState<Record<Part, boolean>>({ task: false, context: false, format: false, example: false, rules: false });
  const score = PARTS.filter((p) => on[p.id]).length;
  const out = reply(on);
  const parsable = on.format && on.rules;
  const say = !on.task
    ? "With no clear task, the model just chats about the review. Turn on “clear task” first."
    : !on.format
      ? "Now it does the job, but in free prose. Fine for a human, awkward for code. Add an output format."
      : !on.rules
        ? "It's using the format, but wraps it in friendly chatter, so json.loads() would fail. Rules like “no text outside the JSON” fix that."
        : !(on.context || on.example)
          ? "Clean JSON! But the label is “Negative” with a capital N, which isn't one of the allowed values. Context or an example pins down the labels."
          : "Every part is pulling its weight: the right task, the right label, a short reason and nothing extra. Code can read this reliably.";
  return (
    <div className="viz">
      <VizHead
        title="build a better prompt"
        how={<>Switch on parts of the prompt one at a time and watch the reply change. The goal: a reply your code can{" "}
          <Tip tip="Parse = turn text into data. For JSON in Python: json.loads(reply).">parse</Tip>.</>}
      />
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">prompt parts</span>
          {PARTS.map((p) => (
            <Toggle key={p.id} on={on[p.id]} set={(v) => setOn((o) => ({ ...o, [p.id]: v }))}>
              <Tip tip={p.tip}>{p.label}</Tip>
            </Toggle>
          ))}
          <div className="vx-meter" role="img" aria-label={`${score} of 5 parts`}><i style={{ width: `${(score / 5) * 100}%`, ["--c" as string]: score >= 4 ? "var(--green)" : "var(--yellow)" }} /></div>
        </div>
        <div className="vx-box">
          <span className="vx-h">the prompt you send</span>
          <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>
            {PARTS.filter((p) => on[p.id]).map((p) => p.text + "\n")}
            {score === 0 && <span className="dim">{"(nothing yet)\n"}</span>}
            <span className="key">{`\nReview: """${REVIEW}"""`}</span>
          </pre>
        </div>
      </div>
      <div className={`vx-box ${parsable && (on.context || on.example) && on.task ? "good" : on.task ? "warn" : "bad"}`}>
        <span className="vx-h">model reply {on.format && <span className={`vx-pill ${parsable ? "good" : "bad"}`}>{parsable ? "json.loads ✓" : "json.loads ✗"}</span>}</span>
        <pre className="vx-code" style={{ whiteSpace: "pre-wrap" }}>{out}</pre>
      </div>
      <Narrator k={JSON.stringify(on)} tone={score === 5 ? "good" : "info"}>{say}</Narrator>
    </div>
  );
}
