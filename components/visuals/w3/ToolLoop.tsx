"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "./ui";

type Msg = { who: "user" | "model" | "code"; text: string; tool?: boolean };

function steps(fail: boolean): { msg: Msg; say: string }[] {
  const s: { msg: Msg; say: string }[] = [
    { msg: { who: "user", text: "Is it hotter in Chennai or Delhi right now?" }, say: "Your code sends the question plus a list of tools the model may ask for (here: get_weather(city))." },
    { msg: { who: "model", text: 'tool call → get_weather({"city": "Chennai"})', tool: true }, say: "The model doesn't know the weather, so it replies with a tool request: a name and JSON arguments. It runs nothing itself." },
  ];
  if (fail) {
    s.push({ msg: { who: "code", text: 'result → {"error": "timeout, try again"}' }, say: "Your code ran the function and it failed. Send the error back as the result; don't hide it." });
    s.push({ msg: { who: "model", text: 'tool call → get_weather({"city": "Chennai"})', tool: true }, say: "Seeing the error, the model retries. A step limit in your loop stops it from retrying forever." });
  }
  s.push(
    { msg: { who: "code", text: 'result → {"temp_c": 33}' }, say: "Your code runs get_weather and appends the result to the conversation, then calls the model again." },
    { msg: { who: "model", text: 'tool call → get_weather({"city": "Delhi"})', tool: true }, say: "It needs a second fact, so it asks again. Each loop = one more model call (and more tokens)." },
    { msg: { who: "code", text: 'result → {"temp_c": 24}' }, say: "Result appended. The loop goes round once more." },
    { msg: { who: "model", text: "Chennai is hotter: 33 °C vs 24 °C in Delhi." }, say: "No tool call this time, just text. That's the signal to stop the loop and show the answer." },
  );
  return s;
}

export function ToolLoopVisual() {
  const [fail, setFail] = useState(false);
  const [n, setN] = useState(1);
  const all = steps(fail);
  const shown = all.slice(0, n);
  const done = n >= all.length;
  const last = shown[shown.length - 1].msg;
  const modelCalls = shown.filter((x) => x.msg.who === "model").length;
  return (
    <div className="viz">
      <VizHead
        title="step through an agent loop"
        how={<>Press Next to walk through{" "}
          <Tip tip="The model asks for a function call; your code runs it and sends back the result; repeat until the model answers in plain text.">tool calling</Tip>. Turn on the failure to see a retry.</>}
      />
      <div className="vx-row">
        <button type="button" className="btn sm yellow" onClick={() => setN((x) => Math.min(all.length, x + 1))} disabled={done}>Next step ▸</button>
        <button type="button" className="btn sm ghost" onClick={() => setN(1)}>Restart</button>
        <Toggle on={fail} set={(v) => { setFail(v); setN(1); }}>first tool call fails</Toggle>
      </div>
      <div className="vx-flow" aria-label="The loop">
        <div className={`vx-step ${last.who === "user" ? "on" : ""}`}>🙋 user<small>asks</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${last.who === "model" && !done ? "on" : ""}`}>🧠 model<small>decides</small></div>
        <span className="vx-arrow">⇄</span>
        <div className={`vx-step ${last.who === "code" ? "on" : ""}`}>⚙️ your code<small>runs the tool</small></div>
        <span className="vx-arrow">→</span>
        <div className={`vx-step ${done ? "good" : "off"}`}>✅ answer<small>{done ? "loop ends" : "not yet"}</small></div>
      </div>
      <div className="vx-box">
        <span className="vx-h">messages so far · model calls: {modelCalls}</span>
        <div className="vx-log" style={{ maxHeight: 220 }}>
          {shown.map((x, i) => (
            <div key={i} className={x.msg.text.includes("error") ? "err" : x.msg.tool ? "warn" : ""}>
              <b>{x.msg.who === "code" ? "tool" : x.msg.who}:</b> {x.msg.text}
            </div>
          ))}
        </div>
      </div>
      <Narrator k={`${n}${fail}`} tone={done ? "good" : "info"} label={`Step ${n} of ${all.length}`}>{shown[shown.length - 1].say}</Narrator>
    </div>
  );
}
