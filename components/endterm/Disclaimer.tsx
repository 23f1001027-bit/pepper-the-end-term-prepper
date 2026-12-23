/** Shown on the hub, before every paper and with every result. */
export function AIDisclaimer({ short = false }: { short?: boolean }) {
  return (
    <div className="ai-warn" role="note">
      <span className="ai-warn-tag">AI-generated · not official</span>
      {short ? (
        <p>Claude, an AI, wrote every question, answer and reason here. Nobody on the course team has checked them, so <strong>some may be wrong</strong>. Follow the sources when something matters.</p>
      ) : (
        <p>
          <strong>These are not official papers.</strong> I asked Claude, an AI, to write every question, answer and reason in the style of the last end term. They don’t come from the
          instructors or from IIT Madras, nobody on the course team has checked them, and they don’t predict what will be asked. <strong>Some may be wrong.</strong> Every answer links to its sources, so check there.
        </p>
      )}
    </div>
  );
}
