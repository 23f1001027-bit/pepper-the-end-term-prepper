/** Safe for the browser: titles and links only. */
export const LESSONS = [
  { id: "prompt", title: "Write a prompt that works without you", sub: "Your exact words go to an AI. Nobody can ask you what you meant.", mins: 6, practise: ["mini-1", "mini-2", "mini-3"] },
  { id: "context", title: "Choose what the AI gets to see", sub: "Five useful facts beat fifty true ones.", mins: 3, practise: ["mini-1"] },
  { id: "ask", title: "Ask questions that change the plan", sub: "If no answer would change what you do, don’t ask it.", mins: 3, practise: ["mini-1"] },
  { id: "checks", title: "Write checks that two people agree on", sub: "“It should be correct” isn’t a check.", mins: 4, practise: ["mini-2"] },
  { id: "doubt", title: "Doubt the evidence, not the tone", sub: "How was it checked? How bad would a mistake be?", mins: 4, practise: ["mini-3"] },
  { id: "numbers", title: "Read the table, fix the decision", sub: "Turn counts into shares. Then find the one sentence that matters.", mins: 4, practise: ["mini-1", "mini-2"] },
  { id: "trace", title: "Read what an agent did", sub: "Four questions to ask at every step.", mins: 3, practise: ["mini-2"] },
] as const;
