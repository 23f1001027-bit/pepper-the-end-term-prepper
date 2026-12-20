"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Pick } from "../w3/ui";

const JOBS = [
  { id: "pw", label: "store users' passwords", right: "argon2", why: "Password hashes are deliberately slow and salted." },
  { id: "secret", label: "keep a file secret", right: "aesgcm", why: "Authenticated encryption hides the data AND detects tampering." },
  { id: "token", label: "make a reset-link token", right: "secrets", why: "Security tokens need an unpredictable random source." },
  { id: "tamper", label: "prove a webhook wasn't changed", right: "hmac", why: "HMAC with a shared secret proves who sent it and that it wasn't altered." },
] as const;
const TOOLS = [
  { id: "argon2", label: "argon2id (slow hash)" },
  { id: "sha256", label: "SHA-256 (fast hash)" },
  { id: "aesgcm", label: "AES-GCM (encrypt)" },
  { id: "hmac", label: "HMAC-SHA256" },
  { id: "secrets", label: "secrets.token_urlsafe" },
  { id: "random", label: "random.randint" },
] as const;
type Job = (typeof JOBS)[number]["id"];
type Tool = (typeof TOOLS)[number]["id"];

// Rough time to try every 8-char lowercase+digit password (36^8 ≈ 2.8 trillion) on one strong GPU.
// Order-of-magnitude only: MD5 ~100+ billion guesses/s, SHA-256 ~20 billion/s, argon2id ~hundreds/s.
const CRACK: Record<string, string> = { md5: "≈ under a minute", sha256: "≈ a few minutes", argon2: "≈ centuries" };

export function CryptoPickerVisual() {
  const [job, setJob] = useState<Job>("pw");
  const [tool, setTool] = useState<Tool | null>(null);
  const j = JOBS.find((x) => x.id === job)!;
  const right = tool === j.right;
  const wrongWhy: Partial<Record<Tool, string>> = {
    sha256: job === "pw" ? "Fast is the problem: an attacker can try billions of guesses a second." : "A plain hash has no secret, so anyone can recompute it after changing the data.",
    random: "random is predictable. Never use it for anything security-related.",
    aesgcm: job === "pw" ? "Encryption is reversible: whoever gets the key gets every password back." : "Encryption is for hiding data, not the best fit here.",
    argon2: "Great for passwords, but this job isn't storing a password.",
    hmac: "HMAC proves integrity; it doesn't hide data or store passwords.",
    secrets: "Good for random tokens, but this job needs something else.",
  };
  return (
    <div className="viz">
      <VizHead
        title="pick the right tool"
        how={<>Choose a job, then the tool you&apos;d use. Rule one of crypto: never invent your own, use a well-known library. And{" "}
          <Tip tip="Hashing is one-way (can't be undone). Encryption is two-way: with the key, you get the original back.">hashing isn&apos;t encryption</Tip>.</>}
      />
      <div className="vx-box"><span className="vx-h">the job</span><Pick value={job} set={(v) => { setJob(v); setTool(null); }} options={JOBS.map((x) => ({ id: x.id, label: x.label }))} /></div>
      <div className="vx-box"><span className="vx-h">your tool</span><Pick mono value={tool ?? ("" as Tool)} set={setTool} options={TOOLS} /></div>
      {job === "pw" && (
        <div className="vx-box">
          <span className="vx-h">time to try every 8-character lowercase+digit password (rough, one high-end GPU)</span>
          {(["md5", "sha256", "argon2"] as const).map((h) => (
            <div key={h} className="vx-gantt-row" style={{ gridTemplateColumns: "76px 1fr 112px" }}>
              <span className="mono">{h === "argon2" ? "argon2id" : h.toUpperCase()}</span>
              <div className="vx-gantt-track"><div className="vx-gantt-bar" style={{ left: 0, width: h === "md5" ? "2%" : h === "sha256" ? "5%" : "100%", ["--c" as string]: h === "argon2" ? "var(--green)" : "var(--red)" }} /></div>
              <small className="faint">{CRACK[h]}</small>
            </div>
          ))}
        </div>
      )}
      <Narrator k={`${job}${tool}`} tone={!tool ? "info" : right ? "good" : "bad"}>
        {!tool ? "Pick a tool for this job." : right ? `Yes. ${j.why}` : `${wrongWhy[tool]} Better: ${TOOLS.find((x) => x.id === j.right)!.label}.`}
      </Narrator>
    </div>
  );
}
