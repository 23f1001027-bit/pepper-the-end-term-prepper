"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick, Toggle } from "../w3/ui";

const ORDERS: Record<number, { owner: string; item: string; addr: string }> = {
  1041: { owner: "Ben", item: "Headphones", addr: "12 Lake Rd, Pune" },
  1042: { owner: "Asha", item: "Running shoes", addr: "7 Hill St, Chennai" },
};
type Guard = "none" | "hidden" | "uuid" | "owner";

export function IdorVisual() {
  const [id, setId] = useState(1041);
  const [guard, setGuard] = useState<Guard>("none");
  const [login, setLogin] = useState(true);
  const me = "Ben";
  const o = ORDERS[id];
  const mine = o.owner === me;
  const leaks = login && !mine && guard !== "owner";
  return (
    <div className="viz">
      <VizHead
        title="the missing ownership check"
        how={<>You&apos;re logged in as <b>Ben</b>. Change the order number in the request, then try each &quot;fix&quot;. Only one is real. The bug is called{" "}
          <Tip tip="Insecure Direct Object Reference: the server takes an id from the request and hands back that object without checking it belongs to the caller.">IDOR</Tip>.</>}
      />
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">request ({login ? "as Ben" : "no login"})</span>
          <Pick mono value={id} set={setId} options={[{ id: 1041, label: "GET /orders/1041" }, { id: 1042, label: "GET /orders/1042" }]} />
          <Toggle on={login} set={setLogin}>send Ben&apos;s login token</Toggle>
        </div>
        <div className="vx-box"><span className="vx-h">the server's protection</span>
          <Pick value={guard} set={setGuard} options={[
            { id: "none", label: "logged-in check only" },
            { id: "hidden", label: "hide other users' links in the page" },
            { id: "uuid", label: "use random-looking ids" },
            { id: "owner", label: "check order.owner == caller" },
          ]} />
        </div>
      </div>
      <pre className="vx-code">
        {"@app.get(\"/orders/{id}\")\ndef get_order(id, user = Depends(current_user)):\n    order = db.get(id)\n"}
        {guard === "owner" ? <span className="hl">{"    if order is None or order.owner != user.id:\n        raise HTTPException(404)   # same answer for 'missing' and 'not yours'\n"}</span> : <span className="dim">{"    # (no ownership check)\n"}</span>}
        {"    return order"}
      </pre>
      <div className={`vx-box ${leaks ? "bad" : "good"}`}>
        <span className="vx-h">response</span>
        {!login ? <span><b>401 Unauthorized</b> · who are you?</span>
          : leaks ? <span><b>200 OK</b> · {o.owner}&apos;s order: {o.item}, delivered to <b>{o.addr}</b></span>
          : !mine ? <span><b>404 Not Found</b></span>
          : <span><b>200 OK</b> · your order: {o.item}</span>}
      </div>
      <Narrator k={`${id}${guard}${login}`} tone={leaks ? "bad" : "good"}>
        {!login ? "No token, so the server stops right there: 401 means “I don't know who you are”. This check works. It's the next one, “is this yours?”, that's missing."
          : mine ? "Your own order: fine. Testing with one user, everything looks perfect. The bug only shows when a second user asks for the first user's object."
          : guard === "none" ? "You're logged in, so the server trusts you with any id. Asha's address just leaked."
          : guard === "hidden" ? "Hiding the link changes the page, not the server. Anyone can still type the URL or replay the request. Hiding is not access control."
          : guard === "uuid" ? "Hard-to-guess ids slow guessing down, but the moment an id leaks (a shared link, a log), the same bug is back. They hide the bug; they don't fix it."
          : "The server checks ownership on every request and answers 404, so it doesn't even confirm the order exists. Put this check in one shared place so no endpoint forgets it."}
      </Narrator>
    </div>
  );
}
