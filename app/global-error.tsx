"use client";
import { useRecovery } from "@/components/SelfHeal";

/** The very last resort, if even the frame around the pages crashes. It has to bring its own styles. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const trying = useRecovery(error, retry);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f2eee4", color: "#161513", fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
        <title>Pepper is restarting</title>
        <div role="alert" style={{ padding: 24, maxWidth: 440 }}>
          <div style={{ fontSize: 56 }} aria-hidden>🌶️</div>
          <h1>{trying ? "Pepper is restarting" : "Pepper is stuck"}</h1>
          <p>{trying ? "Something tripped. Back in a moment." : "Restarting didn’t help. Your saved notes and progress are safe."}</p>
          {!trying && <button type="button" onClick={() => location.reload()} style={{ font: "inherit", fontWeight: 700, padding: "12px 20px", border: "2px solid #161513", borderRadius: 8, background: "#ffce3a", color: "#161513", cursor: "pointer" }}>Try again</button>}
        </div>
      </body>
    </html>
  );
}
