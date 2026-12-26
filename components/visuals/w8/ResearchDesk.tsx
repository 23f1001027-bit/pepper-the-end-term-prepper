"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Doc = { id: string; title: string; ref: string; says: string; next?: string[] };
const DOCS: Doc[] = [
  { id: "A", title: "Lab invoice", ref: "P-204", says: "New microscopes ordered.", next: ["C", "E"] },
  { id: "B", title: "Canteen survey", ref: "none", says: "People want more dosa." },
  { id: "C", title: "Equipment memo", ref: "P-204", says: "The lab asks for the money.", next: ["F", "H"] },
  { id: "D", title: "Parking notice", ref: "none", says: "Gate 2 is closed." },
  { id: "E", title: "Equipment memo", ref: "P-118", says: "About projectors, not microscopes." },
  { id: "F", title: "Approval letter", ref: "P-204", says: "Approved: ₹48,000." },
  { id: "G", title: "Sports day plan", ref: "none", says: "Relay at 4 pm." },
  { id: "H", title: "Approval letter", ref: "P-210", says: "Approved: ₹9,500, for chairs." },
];
const BUDGET = 5;

export function ResearchDeskVisual() {
  const [open, setOpen] = useState<string[]>(["A"]);
  const left = BUDGET - open.length;
  const found = open.includes("F");
  const last = DOCS.find((d) => d.id === open[open.length - 1])!;
  const leads = new Set(DOCS.filter((d) => open.includes(d.id) && d.ref === "P-204").flatMap((d) => d.next ?? []));
  const trail = DOCS.filter((d) => open.includes(d.id) && d.ref === "P-204");
  const over = !found && left === 0;
  return (
    <div className="viz">
      <VizHead
        title="answer it without reading everything"
        how={<>How much was approved for the microscopes? You may open <b>{BUDGET}</b> files out of {DOCS.length}, and the invoice is already open. Follow the{" "}
          <Tip tip="A detail that appears in more than one document, like a project number. It tells you which documents belong together.">shared reference</Tip>.</>}
      />
      <div className="vx-docs">
        {DOCS.map((d) => {
          const isOpen = open.includes(d.id);
          return (
            <button key={d.id} type="button" className={`vx-doc ${isOpen ? (d.ref === "P-204" ? "pick" : "dim") : leads.has(d.id) ? "warn" : ""}`} style={{ textAlign: "left", font: "inherit", fontSize: ".78rem", color: "inherit" }}
              disabled={isOpen || left === 0 || found} onClick={() => setOpen((o) => [...o, d.id])}>
              <b>{d.id} · {d.title}</b>
              {isOpen ? <>ref: {d.ref}<br />{d.says}{d.next && d.ref === "P-204" ? ` See ${d.next.join(" or ")}.` : ""}</> : leads.has(d.id) ? "mentioned · tap to open" : "tap to open"}
            </button>
          );
        })}
      </div>
      <div className="vx-cols">
        <div className="vx-box"><span className="vx-h">reads used</span><span className="vx-big">{open.length} / {BUDGET}</span>
          <div className="vx-meter" style={{ ["--c" as string]: left <= 1 ? "var(--red)" : "var(--blue)" }}><i style={{ width: `${(open.length / BUDGET) * 100}%` }} /></div></div>
        <div className={`vx-box ${found ? "good" : ""}`}><span className="vx-h">what you could write, with proof</span>
          {found ? <b>₹48,000 was approved [{trail.map((d) => d.id).join(", ")}]</b> : <small className="faint">Nothing you can back up yet.</small>}</div>
      </div>
      <div className="vx-row"><button type="button" className="btn sm ghost" onClick={() => setOpen(["A"])}>↺ Start over</button></div>
      <Narrator k={open.join("")} tone={found ? "good" : over || (last.ref !== "P-204" && open.length > 1) ? "bad" : "info"}>
        {found ? `Done in ${open.length} reads. You followed P-204 and skipped the rest, and the letters in brackets are your citations: anyone can check them.`
          : over ? "Out of reads. Opening files at random burns the budget. Start over and only follow files the last useful one points to."
          : open.length === 1 ? "The invoice has the reference P-204 and mentions C and E. Both are called “Equipment memo”, so the title won't help you."
          : last.ref === "P-204" ? `P-204 again, so ${last.id} belongs to the same story. See where it points next.`
          : `${last.id} has a different reference, so it isn't part of this story. That cost one read. Go back to your last good lead.`}
      </Narrator>
    </div>
  );
}
