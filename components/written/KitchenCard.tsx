import Link from "@/components/Link";

/** Points to the Prompt Kitchen from pages where written questions come up. */
export function KitchenCard({ children }: { children: React.ReactNode }) {
  return (
    <aside className="kitchen-card">
      <span className="kitchen-icon" aria-hidden>♨&#xFE0E;</span>
      <p><strong>Prompt Kitchen</strong><span>{children}</span></p>
      <Link href="/prompt-kitchen" className="btn yellow sm">Open the Prompt Kitchen →</Link>
    </aside>
  );
}
