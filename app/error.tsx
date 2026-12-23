"use client";
import { useRecovery } from "@/components/SelfHeal";
import { ReportLink } from "@/components/ReportIssue";

/** Shown if a page crashes. The top bar stays, and the page tries to bring itself back. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const trying = useRecovery(error, retry);
  return (
    <div className="wrap narrow nf" role="alert">
      <div className="nf-disc" aria-hidden><span className="pixel">{trying ? "…" : "!"}</span></div>
      <h1 className="display" style={{ fontSize: "2.2rem", margin: "10px 0" }}>{trying ? "One moment" : "This page is stuck"}</h1>
      <p className="muted">
        {trying ? "Something tripped. The page is restarting itself." : "I tried restarting it a few times and it didn’t help. Your saved notes and progress are safe."}
      </p>
      {!trying && (
        <>
          <div className="row" style={{ gap: 10, justifyContent: "center" }}>
            <button type="button" className="btn yellow" onClick={() => location.reload()}>Try again</button>
            {/* A full page load on purpose: it starts everything fresh. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="btn ghost" href="/shelf">Go to the shelf</a>
          </div>
          <p className="faint">Still stuck? <ReportLink>Report an issue</ReportLink>.</p>
        </>
      )}
    </div>
  );
}
