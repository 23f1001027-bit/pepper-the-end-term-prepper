const PAGES = [["reports", "Reports and feedback"], ["stats", "Who's using Pepper"], ["database", "Database usage"]] as const;

export function AdminNav({ on }: { on: (typeof PAGES)[number][0] }) {
  return (
    <nav className="tabs" aria-label="Admin pages" style={{ display: "flex", width: "fit-content", marginBottom: 14 }}>
      {PAGES.map(([id, label]) => <a key={id} href={`/admin/${id}`} className={id === on ? "on" : ""} aria-current={id === on ? "page" : undefined}>{label}</a>)}
    </nav>
  );
}
