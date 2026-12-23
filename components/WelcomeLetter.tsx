import Link from "@/components/Link";

/** Ana's welcome note, written by her. Only capitals and layout were added, so keep the words as they are. Lives at /how-to-use. */
export function WelcomeLetter() {
  return (
    <div className="letter">
      <p className="letter-hi">Hi, I&apos;m Ana. Welcome to Pepper (....the End Term Prepper, heh).</p>
      <p>
        I was making breakfast one morning whilst simultaneously worrying about how the heck I was going to prep for the upcoming end term.
      </p>
      <p>
        Then, a silly idea popped in my head and this temporary site was born. Vision, features, design and concept by me. Site code by Claude Code.
      </p>
      <p>
        Since so much of this term was done with AI, why not ask AI to help me prep for the end term that has an AI focused syllabus? After all,
        who better to ask about AI than an AI agent itself?
      </p>
      <p>
        I originally made this site for myself to save time and usage tokens, but if you stumbled upon this, feel free to take whatever helps and
        leave out the rest.
      </p>
      <h2 className="letter-h">So, how should you use this site?</h2>
      <p>
        Honestly? I leave it to you. This is based on what works for me, after all. But I imagine the breakdown of core concepts in this
        interactive, gamified, visual style will be helpful.
      </p>
      <p>
        The only thing I will say is, <strong>verify what you&apos;re learning yourself</strong>. Use the weekly explainers and test questions for
        basic understanding, then go on Google Search tangents to do more reading. Be curious!
      </p>
      <p>
        Oh, and read all the articles relating to the ideation sessions, projects and GAs on{" "}
        <a href="https://talks.s-anand.net/" target="_blank" rel="noopener noreferrer">Anand Sir&apos;s talks website</a>.
      </p>
      <p>
        Best of luck to you for the <Link href="/shelf#endterm">final boss</Link>, dear peer. The end term exam is spicy, but remember that
        you&apos;re spicier :D
      </p>
      <p className="letter-ps">(P.S. I wrote this myself, by the way. Not AI-generated!)</p>
    </div>
  );
}
