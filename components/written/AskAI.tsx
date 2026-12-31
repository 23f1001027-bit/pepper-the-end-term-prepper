"use client";
import { useCallback, useEffect, useState } from "react";
import { usePepper } from "../PepperProvider";
import { markingRequest, questionAndAnswer } from "@/lib/feedback";
import type { ETWritten } from "@/content/endterm/types";
import { blocksText } from "./Blocks";

/** `fill` = a link that opens a new chat with the text already in it. Without one, the site only takes a paste. */
const AIS: { id: string; name: string; open: string; fill?: string }[] = [
  { id: "chatgpt", name: "ChatGPT", open: "https://chatgpt.com/", fill: "https://chatgpt.com/?q=" },
  { id: "claude", name: "Claude", open: "https://claude.ai/new", fill: "https://claude.ai/new?q=" },
  { id: "copilot", name: "Copilot", open: "https://copilot.microsoft.com/" },
  { id: "deepseek", name: "DeepSeek", open: "https://chat.deepseek.com/" },
  { id: "gemini", name: "Gemini", open: "https://gemini.google.com/app" },
  { id: "google", name: "Google AI Mode", open: "https://www.google.com/ai", fill: "https://www.google.com/search?udm=50&q=" },
  { id: "grok", name: "Grok", open: "https://grok.com/", fill: "https://grok.com/?q=" },
  { id: "perplexity", name: "Perplexity", open: "https://www.perplexity.ai/", fill: "https://www.perplexity.ai/search?q=" },
];
const LS = "pepper-ai", EVT = "pepper:ai";
const LINK_MAX = 7500; // longer links get refused by some sites

/** Which AI someone prefers. Kept only in this browser. */
function useChosenAI() {
  const [id, setId] = useState(AIS[0].id);
  useEffect(() => {
    const read = () => { try { const v = localStorage.getItem(LS); if (AIS.some((a) => a.id === v)) setId(v!); } catch { /* blocked */ } };
    const on = (e: Event) => setId((e as CustomEvent).detail);
    read();
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  const choose = useCallback((v: string) => {
    try { localStorage.setItem(LS, v); } catch { /* blocked */ }
    window.dispatchEvent(new CustomEvent(EVT, { detail: v }));
  }, []);
  return { ai: AIS.find((a) => a.id === id)!, choose };
}

/** Opens the chosen AI with a text ready in the chat. It's always copied too, in case the site ignores the link. */
export function SendToAI({ text, label, id }: { text: () => string; label: string; id: string }) {
  const { toast } = usePepper();
  const { ai, choose } = useChosenAI();
  const send = () => {
    const t = text();
    if (!t) return toast("Write your answer first.", "✎");
    const link = ai.fill ? ai.fill + new URLSearchParams({ q: t }).toString().slice(2) : "";
    const filled = !!link && link.length <= LINK_MAX;
    const copied = navigator.clipboard?.writeText(t) ?? Promise.reject(new Error("no clipboard"));
    window.open(filled ? link : ai.open, "_blank", "noopener,noreferrer");
    copied.then(
      () => toast(filled ? `Opening ${ai.name}. If the chat is empty, just paste: it’s copied too.` : `Copied. Paste it into the ${ai.name} chat that just opened.`, "📋"),
      () => toast(filled ? `Opening ${ai.name}.` : "Your browser didn’t allow copying. Try another AI from the list.", filled ? "📋" : "⚠️"),
    );
  };
  return (
    <span className="wr-send">
      <label htmlFor={`${id}-ai`}>My AI</label>
      <select id={`${id}-ai`} value={ai.id} onChange={(e) => choose(e.target.value)}>
        {AIS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      <button type="button" className="btn sm" onClick={send}>{label} ↗</button>
    </span>
  );
}

/** Next to each written question: send the question and the student's answer to their own AI, ready to be marked. */
export function AskAI({ q, text, revealed = true }: { q: ETWritten; text: () => string; revealed?: boolean }) {
  const { toast } = usePepper();
  const copy = () => {
    const t = text();
    if (!t.trim()) return toast("Write your answer first.", "✎");
    (navigator.clipboard?.writeText(questionAndAnswer(q, t, blocksText)) ?? Promise.reject(new Error("no clipboard"))).then(
      () => toast("Copied. Paste it wherever you like.", "📋"), () => toast("Your browser didn’t allow copying.", "⚠️"));
  };
  return (
    <div className="wr-ai">
      <SendToAI id={q.id} label="Send question and answer" text={() => { const t = text(); return t.trim() ? markingRequest(q, t, blocksText, revealed) : ""; }} />
      <button type="button" className="btn sm ghost" onClick={copy}>Copy question and answer</button>
      <p className="faint">“Send” asks your AI to mark this answer. “Copy” takes only the question and your answer, for you to paste anywhere. Either way it leaves Pepper, so don’t put personal details in it. AI marks can be wrong, and aren’t how your exam will be marked.</p>
    </div>
  );
}
