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

/** Wherever written answers get comments or marks. */
export function WrittenDisclaimer({ short = false }: { short?: boolean }) {
  if (short) return <p className="wr-disc-short">Marks and comments on written answers are only a rough guide. They aren’t official, and your exam may be marked differently.</p>;
  return (
    <div className="ai-warn soft" role="note">
      <span className="ai-warn-tag">Marks here are a rough guide</span>
      <ul>
        <li><strong>I don’t know how the real answers are marked.</strong> The marks and word limits copy the last paper, but the marking points and model answers are Claude’s. Your exam may be marked quite differently.</li>
        <li><strong>The comments come from simple checks in your browser.</strong> No teacher or AI reads your answer, so they can miss a good idea or praise a weak one.</li>
        <li><strong>Prompts can behave differently each time.</strong> As far as I know, a prompt is run exactly as you wrote it, and marked on the AI’s reply. I don’t know which AI is used.</li>
        <li><strong>“Send” buttons open another company’s site.</strong> Your answer goes there only when you press one. Leave out personal details, and doubt the marks an AI gives you.</li>
        <li><strong>This is for practice only.</strong> There’s no AI in the exam hall, so write your own answer before you ask for help.</li>
      </ul>
    </div>
  );
}
