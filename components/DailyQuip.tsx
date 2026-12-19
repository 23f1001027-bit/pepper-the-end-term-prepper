/** A light-hearted line under the countdown. A new one every two days (IST). */
const QUIPS = [
  "Today's forecast: 100% chance of reading the error message properly.",
  "404: excuses not found.",
  "CORS error: your sleep schedule isn't on the allowed origins list.",
  "“It works on my machine” is not a deployment strategy. Neither is crying.",
  "Hydration matters. For you, not just for React.",
  "There are 10 kinds of students: those who read the logs, and those who will.",
  "A pinch of revision a day keeps the panic away. 🌶️",
  "Status 418: I'm a teapot. Status you: I'm a legend.",
  "Embeddings say “exam” and “snacks” are very close in meaning. We agree.",
  "Today's vibe: temperature 0. Calm, focused, deterministic.",
  "Chunk your revision like a good RAG pipeline: small pieces, a little overlap.",
  "Ctrl+S your progress. Ctrl+Z your doubts.",
  "If at first you don't succeed, check the logs. Then check them again.",
  "Rate limit reached. Please take a 5-minute snack break and retry.",
  "Docker tip: your brain caches layers too. Revise the basics first.",
  "Today's agent loop: read, think, nap, repeat. Add a step limit.",
  "Prompt for today: “Be calm. Output: one topic. No extra text.”",
  "Every expert once typed `cd ..` five times in a row.",
  "Keep your secrets out of Git and your snacks out of the keyboard.",
  "git commit -m \"studied a bit\" is still a commit. Ship it.",
  "Idempotent study tip: re-reading a topic twice never breaks anything.",
  "Your notes are the only cache that never expires (until 11 Jan).",
];

export function DailyQuip() {
  // Day number in IST, so the line flips at midnight India time, every 2 days.
  const day = Math.floor((Date.now() + 5.5 * 3600_000) / 86_400_000);
  const q = QUIPS[Math.floor(day / 2) % QUIPS.length];
  return <p className="boss-quip"><span aria-hidden>✦ </span>{q.split(/`([^`]+)`/).map((s, i) => (i % 2 ? <code key={i}>{s}</code> : s))}</p>;
}
