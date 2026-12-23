import Link from "@/components/Link";
import { LandingButtons } from "@/components/LandingButtons";
import { DeletedNotice } from "@/components/DeletedNotice";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SHUTDOWN_SHORT } from "@/lib/dates";

export const metadata = { title: { absolute: "Pepper, the end-term prepper" } };

/* eslint-disable @next/next/no-img-element -- small, already-optimised cut-outs; the image service would only add requests */
const Art = ({ src, w, h, className }: { src: string; w: number; h: number; className?: string }) => (
  <img src={`/art/${src}.webp`} width={w} height={h} alt="" className={className} draggable={false} />
);
const Star = ({ className }: { className: string }) => (
  <svg className={`ink ${className}`} viewBox="0 0 60 60"><path d="M30 5c3 9 5 14 8 17 6 1 11 1 17 1-6 5-11 8-14 12 1 7 3 12 5 18-6-3-11-7-16-10-5 4-10 8-16 11 2-7 4-12 4-18C13 32 9 28 4 24c7 0 12-1 18-2 3-5 5-10 8-17z" /></svg>
);
/** The kind of crossing-out you do with a pen that's nearly empty. */
const Oops = ({ children }: { children: string }) => (
  <s className="oops">{children}<svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden><path d="M3 17C20 8 30 22 44 12s20 10 34 1 22 9 38 1M6 10c22 9 38-3 56 6s34-7 52 3M4 22c26-9 44 4 62-5s30 6 48 0" /></svg></s>
);

/** The front door: a page out of a scrapbook, and two buttons. The site's own top bar and footer stay away. */
export default function Landing() {
  return (
    <div className="land">
      <div className="land-page">
        <DeletedNotice />
        <div className="land-theme"><ThemeToggle /></div>

        <div className="land-stage">
          <p className="pen pen-hi">hi, i&apos;m ana.<br />so glad<span> </span><br className="wide-br" />you&apos;re here!</p>
          <p className="pen pen-what">TDS, SEP 2026<svg className="ink" viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden><path d="M3 9c40-6 90-5 190-4M12 14c50-4 110-4 172-2M30 19c40-3 80-3 130-1" /></svg></p>
          <p className="pen pen-in">INSIDE: WEEKLY<br />EXPLAINERS, <Oops>PANIC</Oops>,<br />REFLECTIONS,<br />PRACTICE PAPERS</p>
          <p className="pen pen-date">END TERM:<br />10 JAN 2027</p>

          <div className="cluster" aria-hidden>
            <div className="scrap s-cobalt"><div><Art src="green-curl" w={238} h={560} /></div></div>
            <div className="scrap s-pink"><div><Art src="red" w={163} h={640} /></div></div>
            <div className="scrap s-teal"><div><Art src="print-yellow" w={600} h={490} /></div></div>
            <div className="scrap s-sun"><div><Art src="trio-cut" w={680} h={253} /></div></div>
            <div className="scrap s-lilac"><div><Art src="print-orange" w={480} h={401} /></div></div>
            <figure className="snap"><div><Art src="trio" w={680} h={219} /></div><figcaption>study group</figcaption></figure>
            <svg className="clip" viewBox="0 0 30 84"><path d="M8 24v38a7 7 0 0 0 14 0V16a10 10 0 0 0-20 0v50a13 13 0 0 0 26 0V26" /></svg>
          </div>

          <h1 className="land-title">
            <span className="word">Pepper</span>
            <span className="land-sub">the end&#8209;term prepper</span>
          </h1>

          <div className="spill" aria-hidden>
            <Art src="print-mint" w={367} h={560} className="sp-mint" />
            <Art src="print-pink" w={529} h={600} className="sp-pink" />
            <Art src="slice-red-1" w={199} h={240} className="sp-a" />
            <Art src="slice-green-2" w={240} h={212} className="sp-b" />
            <Art src="slice-red-2" w={240} h={229} className="sp-c" />
            <Art src="slice-green-1" w={240} h={208} className="sp-d" />
            <Art src="print-slices" w={300} h={183} className="sp-e" />
            <svg className="ink postmark" viewBox="0 0 230 120">
              <circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="35" />
              <defs><path id="pm" d="M60 60m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0" /></defs>
              <text><textPath href="#pm" startOffset="2%">PEPPER · THE SHELF · TDS · </textPath></text>
              <text x="60" y="58" textAnchor="middle" className="big">10 JAN</text><text x="60" y="73" textAnchor="middle">2027</text>
              <path d="M116 34c18-9 32 9 50 0s32 9 56 0M118 50c18-9 32 9 50 0s32 9 56 0M118 66c18-9 32 9 50 0s32 9 56 0M116 82c18-9 32 9 50 0s32 9 56 0" />
            </svg>
            <svg className="ink postmark two" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="46" /><path d="M42 38c14-8 38-2 38 16 0 20-18 32-40 34-6 0-8-5-3-8 12-7 14-18 12-28-1-6-2-11-7-14zM60 34c2-9 8-12 16-11" /></svg>
            <Star className="st-1" /><Star className="st-2" /><Star className="st-3" /><Star className="st-4" />
            <svg className="ink doo-chili" viewBox="0 0 90 60"><path d="M10 44c22 8 52 0 58-22 2-8-8-13-15-7C44 22 36 36 10 44zM62 13c3-7 8-10 15-9M57 16c4-2 8-2 11 2" /></svg>
            <svg className="ink doo-loop" viewBox="0 0 160 60"><path d="M4 40c14-34 36-34 34-10S14 52 24 32s40-30 42-6-24 22-14 2 40-28 42-4-22 20-12 2 36-24 52-8 14 26 22 22" /></svg>
            <svg className="ink doo-heart" viewBox="0 0 60 54"><path d="M30 49C10 34 3 24 6 14 9 5 22 3 30 16 37 3 51 4 54 14c3 11-6 22-24 35zM25 40c-9-7-14-14-13-20" /></svg>
            <svg className="ink doo-bolt" viewBox="0 0 60 60"><path d="M34 4 14 33h14l-6 23 24-32H32z" /></svg>
          </div>
        </div>

        <LandingButtons />

        <p className="land-fine">
          <Link href="/how-to-use">a note from ana</Link>
          <span aria-hidden> · </span>
          <Link href="/about">fine print</Link>
          <span aria-hidden> · </span>
          <span>unofficial, and not checked by the course team. closes {SHUTDOWN_SHORT}.</span>
        </p>
      </div>
    </div>
  );
}
