"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Req = { id: string; label: string; method: "GET" | "POST" | "DELETE"; path: string; body?: string };
const REQS: Req[] = [
  { id: "get", label: "GET /items/42", method: "GET", path: "/items/42" },
  { id: "query", label: "GET /items/42?q=red", method: "GET", path: "/items/42?q=red" },
  { id: "bad", label: "GET /items/abc", method: "GET", path: "/items/abc" },
  { id: "post", label: "POST /items (full)", method: "POST", path: "/items", body: '{"name": "pen", "price": 10}' },
  { id: "post-miss", label: "POST /items (no price)", method: "POST", path: "/items", body: '{"name": "pen"}' },
  { id: "delete", label: "DELETE /items/42", method: "DELETE", path: "/items/42" },
  { id: "nope", label: "GET /users", method: "GET", path: "/users" },
];

type Out = { route: 0 | 1 | null; status: number; body: string; tone: "good" | "bad"; say: string };
function answer(r: Req): Out {
  switch (r.id) {
    case "get":
      return { route: 0, status: 200, body: '{"item_id": 42, "q": null}', tone: "good", say: "The URL matched route 1. FastAPI pulled 42 out of the path, turned it into an int, and passed it to read_item. No ?q= was sent, so q is None." };
    case "query":
      return { route: 0, status: 200, body: '{"item_id": 42, "q": "red"}', tone: "good", say: "Same route, but now ?q=red fills the q argument. Anything after ? is a query parameter, and it's optional here because it has a default." };
    case "bad":
      return { route: 0, status: 422, body: '{"detail": [{"loc": ["path", "item_id"],\n  "msg": "Input should be a valid integer"}]}', tone: "bad", say: "The URL shape matched, but “abc” isn't an int. FastAPI refused with 422 before your function ran, and said exactly which field was wrong." };
    case "post":
      return { route: 1, status: 200, body: '{"name": "pen", "price": 10.0, "saved": true}', tone: "good", say: "A POST with a JSON body matched route 2. FastAPI checked the body against the Item model (name: str, price: float), then called create_item." };
    case "post-miss":
      return { route: 1, status: 422, body: '{"detail": [{"loc": ["body", "price"],\n  "msg": "Field required"}]}', tone: "bad", say: "The body is missing price, which the Item model requires. Another 422: the input didn't match the expected shape." };
    case "delete":
      return { route: null, status: 405, body: '{"detail": "Method Not Allowed"}', tone: "bad", say: "/items/42 exists, but only for GET. Asking with DELETE gives 405: right address, wrong method." };
    default:
      return { route: null, status: 404, body: '{"detail": "Not Found"}', tone: "bad", say: "No route has the path /users at all, so FastAPI answers 404." };
  }
}

export function FastapiRoutesVisual() {
  const [pick, setPick] = useState<Req | null>(null);
  const out = pick ? answer(pick) : null;
  const cls = (i: 0 | 1) => (out?.route === i ? "hl" : out ? "dim" : "");
  return (
    <div className="viz">
      <VizHead
        title="send requests to a tiny API"
        how={<>Pick a request. See which{" "}
          <Tip tip="A route is one URL pattern + one method, with the Python function that answers it.">route</Tip> answers it, and the{" "}
          <Tip tip="A three-digit number at the start of every reply: 2xx = OK, 4xx = the request was wrong, 5xx = the server broke.">status code</Tip> that comes back.</>}
      />
      <pre className="vx-code">
        <span className="dim">{"from fastapi import FastAPI\nfrom pydantic import BaseModel\napp = FastAPI()\n\nclass Item(BaseModel):\n    name: str\n    price: float\n\n"}</span>
        <span className={cls(0)}>{'@app.get("/items/{item_id}")\ndef read_item(item_id: int, q: str | None = None):\n    return {"item_id": item_id, "q": q}'}</span>
        {"\n\n"}
        <span className={cls(1)}>{'@app.post("/items")\ndef create_item(item: Item):\n    return {**item.model_dump(), "saved": True}'}</span>
      </pre>
      <div className="scenarios" role="group" aria-label="Requests">
        {REQS.map((r) => (
          <button key={r.id} className={`scenario mono ${pick?.id === r.id ? "on" : ""}`} onClick={() => setPick(r)} aria-pressed={pick?.id === r.id}>
            {r.label}
          </button>
        ))}
      </div>
      {pick && out && (
        <div className="vx-cols">
          <div className="vx-box">
            <span className="vx-h">Request</span>
            <pre className="vx-code">{`${pick.method} ${pick.path}${pick.body ? `\nContent-Type: application/json\n\n${pick.body}` : ""}`}</pre>
          </div>
          <div className={`vx-box ${out.tone}`}>
            <span className="vx-h">Response <span className={`vx-pill ${out.tone}`}>{out.status}</span></span>
            <pre className="vx-code">{out.body}</pre>
          </div>
        </div>
      )}
      <Narrator k={pick?.id ?? "start"} tone={out ? (out.tone === "good" ? "good" : "bad") : "info"}>
        {out ? out.say : "Two routes: one reads an item by its id, one creates an item from JSON. Try the requests one by one, the broken ones too."}
      </Narrator>
    </div>
  );
}
