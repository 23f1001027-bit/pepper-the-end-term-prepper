"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";

type Bind = "127.0.0.1" | "0.0.0.0";
const WHO = [
  { id: "me", icon: "💻", name: "you, on the same laptop", url: "http://localhost:8000" },
  { id: "wifi", icon: "📱", name: "a friend on the same Wi-Fi", url: "http://192.168.1.20:8000" },
  { id: "net", icon: "🌍", name: "a grader on the internet", url: "https://calm-fox.trycloudflare.com" },
] as const;

export function TunnelVisual() {
  const [bind, setBind] = useState<Bind>("127.0.0.1");
  const [tunnel, setTunnel] = useState(false);
  const [last, setLast] = useState("start");
  const reach = (id: string) => (id === "me" ? true : id === "wifi" ? bind === "0.0.0.0" : tunnel);
  const say =
    last === "tunnel" && tunnel
      ? "cloudflared dialled out from your laptop and got a public HTTPS URL. Requests to it come back down that line to localhost:8000, so even a 127.0.0.1-only app is reachable. Anyone with the link can use it now."
      : last === "tunnel"
        ? "Tunnel closed. The internet can't reach your laptop again, which is the safe default."
        : last === "bind" && bind === "0.0.0.0"
          ? "0.0.0.0 means “listen on every network card”, so devices on your Wi-Fi can connect to your laptop's LAN address. The internet still can't: your router doesn't let it in."
          : last === "bind"
            ? "127.0.0.1 only accepts connections from this same machine. Your friend's phone can't connect, even on the same Wi-Fi."
            : "Your app runs on your laptop. Change how it listens, and switch a tunnel on, to see who can reach it.";
  return (
    <div className="viz">
      <VizHead
        title="who can reach your laptop's app?"
        how={<>Change the address the app listens on, then open a{" "}
          <Tip tip="A tool that connects out from your machine to a public service, which gives you a public URL and forwards requests back to you.">tunnel</Tip>.</>}
      />
      <div className="vx-row">
        <span className="vx-h">app listens on</span>
        {(["127.0.0.1", "0.0.0.0"] as Bind[]).map((b) => (
          <button key={b} className={`scenario mono ${bind === b ? "on" : ""}`} onClick={() => { setBind(b); setLast("bind"); }} aria-pressed={bind === b}>{b}:8000</button>
        ))}
        <label className="switch"><input type="checkbox" checked={tunnel} onChange={(e) => { setTunnel(e.target.checked); setLast("tunnel"); }} /><span className="switch-ui" aria-hidden /><span className="mono">cloudflared tunnel --url http://localhost:8000</span></label>
      </div>
      <div className="vx-cols">
        {WHO.map((w) => (
          <div key={w.id} className={`vx-box ${reach(w.id) ? "good" : "bad"}`}>
            <span style={{ fontSize: "1.6rem" }} aria-hidden>{w.icon}</span>
            <strong>{w.name}</strong>
            <span className="mono" style={{ fontSize: ".72rem", overflowWrap: "anywhere" }}>{w.id === "net" && !tunnel ? "(no public URL yet)" : w.url}</span>
            <span className={`vx-pill ${reach(w.id) ? "good" : "bad"}`}>{reach(w.id) ? "✓ can connect" : "✗ can't reach it"}</span>
          </div>
        ))}
      </div>
      <Narrator k={`${bind}${tunnel}${last}`} tone={tunnel ? "good" : "info"}>{say}</Narrator>
    </div>
  );
}
