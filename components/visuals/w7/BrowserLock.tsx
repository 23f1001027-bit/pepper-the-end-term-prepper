"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

type Move = "click" | "debug" | "direct";
const MOVES: { id: Move; label: string }[] = [
  { id: "click", label: "① click the button" },
  { id: "debug", label: "② pause in the debugger, flip `isStudent`" },
  { id: "direct", label: "③ skip the page, send the request yourself" },
];

export function BrowserLockVisual() {
  const [move, setMove] = useState<Move>("click");
  const [server, setServer] = useState(false);
  const sent = move !== "click";
  const got = sent && !server;
  return (
    <div className="viz">
      <VizHead
        title="a lock you hold the key to"
        how={<>A shop gives students 50% off, and you aren&apos;t one. The check lives in the page&apos;s JavaScript. Try each way in, then switch on the server&apos;s own check. Pausing code mid-run uses a{" "}
          <Tip tip="A marker that tells the browser: stop here. While it's paused, you can look at every value and change it.">breakpoint</Tip>.</>}
      />
      <Pick value={move} set={setMove} options={MOVES.map((m) => ({ ...m, label: m.label.replaceAll("`", "") }))} />
      <Toggle on={server} set={setServer}>the server checks student status too</Toggle>
      <div className="vx-cols">
        <div className="vx-box">
          <span className="vx-h">in your browser (yours to change)</span>
          <pre className="vx-code">
            {"function applyDiscount() {\n"}
            <span className={move === "debug" ? "hl" : move === "direct" ? "dim" : ""}>{`${move === "debug" ? "⏸ " : "  "}if (!isStudent) return;`}{move === "debug" ? "\n    ✎ isStudent = true" : ""}{"\n"}</span>
            <span className={move === "direct" ? "dim" : ""}>{"  send(\"/discount\");\n}"}</span>
            {move === "direct" && <span className="err">{"\n\n$ curl -X POST shop.example/discount"}</span>}
          </pre>
        </div>
        <div className="vx-box">
          <span className="vx-h">on the server (out of your reach)</span>
          <pre className="vx-code">
            {"def discount(user):\n"}
            {server ? <span className="ok">{"    if not is_student(user):\n        return 403\n"}</span> : <span className="dim">{"    # trusts the page\n"}</span>}
            {"    return \"50% off\""}
          </pre>
        </div>
      </div>
      <div className={`vx-box ${got ? "bad" : "good"}`}><span className="vx-h">result</span>
        <b>{!sent ? "🔒 the page stops you; nothing was sent" : got ? "💸 50% off, for someone who isn't a student" : "⛔ 403: the server looked it up and said no"}</b></div>
      <Narrator k={`${move}${server}`} tone={got ? "bad" : "good"}>
        {!sent ? "The lock seems to work, as long as you play along. Now try the other two."
          : got ? move === "debug" ? "You stopped the code, changed one value and let it carry on. The page's own code then did the rest." : "You never touched the page at all. Any check written there simply didn't run."
          : "Same trick, no discount. The page's check is still handy, because it gives honest users a quick answer, but it's the server's check that protects the shop."}
      </Narrator>
    </div>
  );
}
