/** Makes lib/demo-data.json: the made-up student and tips shown once Pepper is archived. Run: npx tsx scripts/gen-demo.ts */
import { writeFileSync } from "node:fs";
import { CONTENT } from "../content/registry";
import { OUTLINE } from "../content/outline.gen";
import { scorePaper } from "../lib/scoring";
import { SCOPE_RE, KEY_RE } from "../lib/validate";
import { describeScope } from "../lib/scopes";

type N = Record<string, unknown>;
const t = (text: string, mark?: string): N => ({ type: "text", text, ...(mark && { marks: [{ type: mark }] }) });
/** **bold** and `code` in a line of text. */
const line = (s: string): N[] => s.split(/(\*\*.+?\*\*|`.+?`)/).filter(Boolean).map((x) => (x.startsWith("**") ? t(x.slice(2, -2), "bold") : x.startsWith("`") ? t(x.slice(1, -1), "code") : t(x)));
const p = (s: string): N => ({ type: "paragraph", content: line(s) });
const doc = (...content: N[]) => JSON.stringify({ type: "doc", content });
const list = (...items: string[]): N => ({ type: "bulletList", content: items.map((i) => ({ type: "listItem", content: [p(i)] })) });
const code = (s: string): N => ({ type: "codeBlock", content: [t(s)] });
const day = (d: number, h = 14) => `2026-12-${String(d).padStart(2, "0")}T${String(h).padStart(2, "0")}:20:00.000Z`;

const notes = [
  { scope: "ga0", isPublic: false, updatedAt: day(20), body: doc(p("**Week 0 in one breath:** know what each tool is for before memorising its flags."), list("Terminal: small commands, joined together", "Git: save points you can go back to", "DevTools: see what the browser really received")) },
  { scope: "ga0/learn/http", isPublic: false, updatedAt: day(20, 16), body: doc(p("Status codes by their first digit:"), list("**2xx** it worked", "**3xx** look somewhere else", "**4xx** I asked wrongly", "**5xx** the server broke")) },
  { scope: "ga0/learn/git", isPublic: true, updatedAt: day(21), body: doc(p("Order that finally stuck for me:"), code("git add .\ngit commit -m \"what changed\"\ngit push"), p("Commit is local. Nothing leaves the laptop until `push`.")) },
  { scope: "ga0/learn/css-selectors", isPublic: false, updatedAt: day(27), body: doc(p("A space means **inside**, no space means **the same element**. So `.card .new` and `.card.new` are different things.")) },
  { scope: "ga1/learn/curl", isPublic: false, updatedAt: day(23), body: doc(p("`-i` shows the headers too. Look there first when the body makes no sense.")) },
  { scope: "ga2/learn/compose-services", isPublic: true, updatedAt: day(27, 9), body: doc(p("Inside a container, `localhost` is that container. Use the **service name** to reach the other one.")) },
  { scope: "ga4", isPublic: false, updatedAt: day(26), body: doc(p("Things to look at again before the exam:"), list("how big a chunk should be", "why a good search can still give a bad answer")) },
];

const says: [string, string, number, number, string][] = [
  ["ga0/learn/http", "Demo Jalapeño", 14, 0, "401 means “who are you?” and 403 means “I know who you are, and no”."],
  ["ga0/learn/css-selectors", "Demo Paprika", 9, 1, "Test a selector in the browser console with `document.querySelectorAll()` before putting it in code."],
  ["ga0/learn/charts", "Demo Cayenne", 7, 0, "Check where a bar chart's axis starts before believing how big the gap looks."],
  ["ga1/learn/encode-hash-sign", "Demo Chipotle", 12, 0, "Base64 is **not** a secret. Anybody can turn it back."],
  ["ga1/learn/curl", "Demo Jalapeño", 5, 0, "Add `-v` when a request fails. It shows both what was sent and what came back."],
  ["ga2/learn/middleware-order", "Demo Habanero", 8, 1, "Picture an onion: the request goes in through the layers and the answer comes back out through them in reverse."],
  ["ga3/learn/tool-calling", "Demo Serrano", 11, 0, "The model only **asks** for a tool. Your own code decides whether to run it."],
  ["ga4/learn/one-story", "Demo Paprika", 6, 0, "Write the chart's title as a full sentence. If you can't, there may not be a finding yet."],
  ["ga5/learn/honest-splits", "Demo Chipotle", 10, 0, "If the same person is in both training and test data, the score is flattering you."],
  ["ga6/learn/small-numbers", "Demo Cayenne", 9, 0, "The smallest groups top **and** bottom most rankings, just by luck."],
  ["ga7/learn/supply-chain", "Demo Habanero", 4, 0, "Pin versions, so today's install is the same as yesterday's."],
];
const tips = says.map(([scope, author, up, down, body], i) => ({ id: `demo-${i + 1}`, scope, author, up, down, my: i === 0 ? 1 : 0, mine: false, body: doc(p(body)), updatedAt: day(27 - i, 11) }));

const progress: { key: string; value: unknown; updatedAt: string }[] = [];
const add = (key: string, value: unknown, updatedAt: string) => progress.push({ key, value, updatedAt });
add("tour:done", { done: true }, day(19));
for (const [i, w] of ["ga0", "ga1", "ga2", "ga3"].entries()) {
  const o = OUTLINE[w], c = CONTENT[w as keyof typeof CONTENT];
  const upTo = [99, 9, 6, 3][i];
  o.concepts.slice(0, upTo).forEach((x, j) => {
    add(`learn:${w}:${x.id}`, { done: true }, day(19 + i + (j % 2)));
    const full = c.concepts.find((y) => y.id === x.id)!;
    for (const q of full.quiz) {
      const correct = j !== 4;
      add(`quiz:${w}:${q.id}`, { choice: correct ? q.answer : (q.answer + 1) % q.options.length, correct }, day(19 + i + (j % 2), 15));
    }
  });
  o.ga.slice(0, [12, 6, 3, 1][i]).forEach((g) => add(`ga:${w}:${g.id}`, { reviewed: true }, day(20 + i, 17)));
  if (i > 1) continue;
  const answers: Record<string, unknown> = {};
  c.practice.forEach((q, j) => { answers[q.id] = j === 3 || j === 11 ? (q.type === "mcq" ? q.options.find((op) => op.id !== q.answer[0])!.id : [q.options[0].id]) : q.type === "mcq" ? q.answer[0] : q.answer; add(`pq:${w}:${q.id}`, { answer: answers[q.id] }, day(22 + i, 10)); });
  const r = scorePaper(c.practice, answers);
  add(`paper:${w}`, { startedAt: day(22 + i, 10), submittedAt: day(22 + i, 11), autoScore: r.autoScore, autoMax: r.autoMax, correctCount: r.correctCount, best: r.autoScore / r.autoMax, counted: c.practice.filter((q) => q.section === "ga").map((q) => q.id) }, day(22 + i, 11));
}

for (const s of [...notes, ...tips]) { if (!SCOPE_RE.test(s.scope)) throw new Error(`bad scope ${s.scope}`); const [w, , id] = s.scope.split("/"); if (id && !OUTLINE[w].concepts.some((c) => c.id === id)) throw new Error(`no such idea ${s.scope}`); describeScope(s.scope); }
for (const x of progress) if (!KEY_RE.test(x.key)) throw new Error(`bad key ${x.key}`);
writeFileSync("lib/demo-data.json", JSON.stringify({ notes, tips, progress }));
console.log(`${notes.length} notes, ${tips.length} tips, ${progress.length} progress entries`);
