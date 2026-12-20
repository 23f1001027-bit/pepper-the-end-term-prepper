import Link from "next/link";

/** Ana's welcome note, written by her (kept word for word). Shown on first visit and at /how-to-use. */
export function WelcomeLetter() {
  return (
    <div className="letter">
      <p className="letter-hi">hi, i&apos;m ana. welcome to pepper (....the end term prepper, heh).</p>
      <p>
        i was making breakfast one morning whilst simultaneously worrying about how the heck i was going to prep for the upcoming end term.
        i&apos;m in the same boat as most of us - used AI for the assignments and projects (as intended, i believe) and called it a day.
      </p>
      <p>
        then, a silly idea popped in my head and this temporary site was born. vision, brand, design and concept by me. site code by claude.
      </p>
      <p>
        you see, the way i approach studying for exams goes something like this: i start by googling articles explaining the basics of the subject
        with illustrative examples, find some i like/understand, read, then take notes.
      </p>
      <p>
        after chatgpt blew up, i integrated it into my studyflow by asking it to explain to me a concept I didn&apos;t understand like it would to a
        6 year old. then, i&apos;d take that explanation, verify it with the articles i&apos;d read and make it make sense in my head.
      </p>
      <p>
        this was inspired by a show called <em>&apos;The Einstein Challenge&apos;</em>, which in turn, was inspired by an Albert Einstein quote I love:{" "}
        <q className="letter-quote">If you can&apos;t explain it to a six-year old, you don&apos;t understand it yourself.</q>
      </p>
      <p>
        usually it applies to field experts, but i&apos;ve found that it&apos;s good for exams too, where you need to write in your own words your
        understanding of something.
      </p>
      <p>and i&apos;d say it&apos;s worked quite well, plus it keeps my fundamental research skills from getting rusty!</p>
      <p>
        i originally made this site for myself to save time and usage tokens, but if you stumbled upon this, feel free to take whatever helps and
        leave out the rest.
      </p>
      <h2 className="letter-h">so, how should you use this site?</h2>
      <p>
        honestly? i leave it to you. this is based on what works for me, after all. but i imagine the breakdown of core concepts in this
        interactive, visual style will be helpful.
      </p>
      <p>
        the only thing i will say is, verify what you&apos;re learning yourself. use the weekly explainers and test questions for basic
        understanding, then go on google search tangents to do more reading. be curious!
      </p>
      <p>
        oh, and read all the articles relating to the ideation sessions, projects and GAs on{" "}
        <a href="https://tds.s-anand.net/2026-09/" target="_blank" rel="noopener noreferrer">Anand Sir&apos;s website</a>.
      </p>
      <p>
        best of luck to you for the <Link href="/#endterm">final boss</Link>, dear peer. the end term exam is spicy, but remember that you&apos;re
        spicier :D
      </p>
      <p className="letter-ps">(p.s. i wrote this myself, by the way. not ai-generated!)</p>
    </div>
  );
}
