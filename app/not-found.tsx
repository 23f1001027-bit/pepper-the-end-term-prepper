import Link from "@/components/Link";

export default function NotFound() {
  return (
    <div className="wrap narrow nf">
      <div className="nf-disc" aria-hidden><span className="pixel">404</span></div>
      <h1 className="display" style={{ fontSize: "2.2rem", margin: "10px 0" }}>Disc not found</h1>
      <p className="muted">That cartridge isn’t on the shelf (yet). New weeks get added as the course goes.</p>
      <Link href="/shelf" className="btn yellow">Back to the shelf</Link>
    </div>
  );
}
