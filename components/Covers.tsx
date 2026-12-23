import type { CoverArt, ShelfItem } from "@/content/types";

/** Each title on the shelf gets its own little animated cover. Pure SVG + CSS. */
export function Art({ art }: { art: CoverArt }) {
  switch (art) {
    case "bootcamp":
      return (
        <div className="art art-bootcamp">
          <div className="crt">
            <div className="crt-bar"><i /><i /><i /></div>
            <pre className="crt-text">
              <span className="l1">$ pwd</span>
              <span className="l2">~/bridge-lab</span>
              <span className="l3">$ uv run app.py</span>
              <span className="l4">20.0</span>
              <span className="l5">$ git push<b className="cursor">█</b></span>
            </pre>
          </div>
          <svg className="mountains" viewBox="0 0 200 60" preserveAspectRatio="none">
            <path d="M0 60 L30 25 L55 45 L90 8 L120 40 L150 20 L200 52 L200 60Z" fill="#1fa463" opacity=".55" />
            <path d="M0 60 L40 38 L70 52 L110 30 L160 50 L200 40 L200 60Z" fill="#39ff88" opacity=".35" />
          </svg>
        </div>
      );
    case "toolkit":
      return (
        <div className="art art-toolkit">
          <svg viewBox="0 0 200 200">
            <g className="gear g1"><circle cx="70" cy="80" r="34" fill="#161513" /><circle cx="70" cy="80" r="12" fill="#f4c22b" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x="64" y="36" width="12" height="16" rx="2" fill="#161513" transform={`rotate(${i * 45} 70 80)`} />)}</g>
            <g className="gear g2"><circle cx="128" cy="128" r="24" fill="#2f5bea" /><circle cx="128" cy="128" r="8" fill="#f4c22b" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x="123" y="96" width="10" height="12" rx="2" fill="#2f5bea" transform={`rotate(${i * 51.4} 128 128)`} />)}</g>
            <text x="100" y="186" textAnchor="middle" className="svg-mono" fill="#161513">{"{ } < > $ _"}</text>
          </svg>
        </div>
      );
    case "deploy":
      return (
        <div className="art art-deploy">
          <svg viewBox="0 0 200 200">
            <g className="cloud c1"><ellipse cx="40" cy="50" rx="26" ry="10" fill="#fff" opacity=".9" /></g>
            <g className="cloud c2"><ellipse cx="160" cy="90" rx="30" ry="11" fill="#fff" opacity=".7" /></g>
            <g className="rocket">
              <path d="M100 40 C118 60 118 100 112 122 L88 122 C82 100 82 60 100 40Z" fill="#fff" stroke="#161513" strokeWidth="4" />
              <circle cx="100" cy="80" r="9" fill="#f4c22b" stroke="#161513" strokeWidth="3" />
              <path d="M88 108 L74 128 L88 124Z M112 108 L126 128 L112 124Z" fill="#e5484d" stroke="#161513" strokeWidth="3" />
              <path className="flame" d="M92 124 Q100 160 108 124Z" fill="#f26b21" />
            </g>
            <text x="100" y="188" textAnchor="middle" className="svg-mono" fill="#fff">200 OK</text>
          </svg>
        </div>
      );
    case "prompt":
      return (
        <div className="art art-prompt">
          <div className="bubble b1">You are a helpful…</div>
          <div className="bubble b2 me">Never say yes.</div>
          <div className="bubble b3">…Yes?</div>
          <div className="bubble b4 me">{"{ \"label\": \"GOOD\" }"}</div>
        </div>
      );
    case "rag":
      return (
        <div className="art art-rag">
          <svg viewBox="0 0 200 200">
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x="30" y={30 + i * 16} width={i % 3 === 1 ? 110 : 140} height="7" rx="3" fill="#fff" opacity=".55" />)}
            <rect className="hit" x="30" y="94" width="140" height="7" rx="3" fill="#f4c22b" />
            <g className="lens"><circle cx="80" cy="96" r="26" fill="rgba(255,255,255,.18)" stroke="#161513" strokeWidth="6" /><path d="M98 116 L124 142" stroke="#161513" strokeWidth="9" strokeLinecap="round" /></g>
          </svg>
        </div>
      );
    case "project1":
    case "project2":
      return (
        <div className={`art art-project ${art === "project2" ? "p2" : ""}`}>
          <div className="hazard" />
          <div className="blocks"><i /><i /><i /><i /></div>
          <div className="bignum pixel">{art === "project2" ? "P2" : "P1"}</div>
        </div>
      );
    case "agents":
      return (
        <div className="art art-agents">
          <svg viewBox="0 0 200 200">
            <line x1="100" y1="34" x2="100" y2="58" stroke="#161513" strokeWidth="5" />
            <circle className="antenna" cx="100" cy="30" r="8" fill="#f4c22b" stroke="#161513" strokeWidth="4" />
            <rect x="52" y="58" width="96" height="78" rx="18" fill="#fff" stroke="#161513" strokeWidth="5" />
            <g className="eyes"><circle cx="82" cy="94" r="10" fill="#161513" /><circle cx="118" cy="94" r="10" fill="#161513" /></g>
            <rect x="80" y="114" width="40" height="8" rx="4" fill="#161513" />
            <text x="100" y="178" textAnchor="middle" className="svg-mono" fill="#fff">tool_call()</text>
          </svg>
        </div>
      );
    case "swarm":
      return (
        <div className="art art-swarm">
          {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
          <b />
        </div>
      );
    case "security":
      return (
        <div className="art art-security">
          <svg viewBox="0 0 200 200">
            <path d="M70 92 V70 a30 30 0 0 1 60 0 V92" fill="none" stroke="#39ff88" strokeWidth="9" />
            <rect x="56" y="90" width="88" height="70" rx="10" fill="#1c1c1a" stroke="#39ff88" strokeWidth="5" />
            <circle cx="100" cy="120" r="9" fill="#39ff88" /><rect x="96" y="124" width="8" height="18" fill="#39ff88" />
          </svg>
          <div className="laser" />
          <pre className="hexrain">{"0x4F 0xA2 OR 1=1 <script> ../../ JWT none"}</pre>
        </div>
      );
    case "aisec":
      return (
        <div className="art art-aisec">
          <svg viewBox="0 0 200 200">
            <g className="tri">
              <polygon points="100,34 162,140 38,140" fill="none" stroke="#161513" strokeWidth="6" strokeLinejoin="round" />
              <circle cx="100" cy="34" r="12" fill="#e5484d" stroke="#161513" strokeWidth="4" />
              <circle cx="162" cy="140" r="12" fill="#f4c22b" stroke="#161513" strokeWidth="4" />
              <circle cx="38" cy="140" r="12" fill="#2f5bea" stroke="#161513" strokeWidth="4" />
            </g>
            <text x="100" y="182" textAnchor="middle" className="svg-mono" fill="#161513">data · tools · exfil</text>
          </svg>
        </div>
      );
    case "roe":
      return (
        <div className="art art-roe">
          <svg viewBox="0 0 200 200">
            <rect x="88" y="26" width="24" height="14" rx="3" fill="#161513" />
            <circle cx="100" cy="108" r="62" fill="#fff" stroke="#161513" strokeWidth="7" />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x="98" y="52" width="4" height="10" fill="#161513" transform={`rotate(${i * 30} 100 108)`} />)}
            <path d="M100 108 L100 60 A48 48 0 0 1 141 84 Z" fill="#e5484d" opacity=".3" />
            <line className="clock-hand" x1="100" y1="108" x2="100" y2="62" stroke="#161513" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="108" r="7" fill="#161513" />
          </svg>
          <div className="roe-badge pixel">45:00</div>
        </div>
      );
    case "finalboss":
      return (
        <div className="art art-final">
          <div className="stars">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}</div>
          <svg viewBox="0 0 200 200" className="crown">
            <path d="M40 130 L48 66 L78 100 L100 50 L122 100 L152 66 L160 130 Z" fill="#f4c22b" stroke="#fff6d8" strokeWidth="4" strokeLinejoin="round" />
            <rect x="40" y="132" width="120" height="16" rx="3" fill="#f4c22b" stroke="#fff6d8" strokeWidth="4" />
            <circle cx="100" cy="112" r="8" fill="#e5484d" />
          </svg>
          <div className="boss pixel">FINAL BOSS</div>
        </div>
      );
  }
}

export function CoverFront({ item, compact = false }: { item: ShelfItem; compact?: boolean }) {
  const label = item.kind === "ga" ? `WEEK ${item.spineNumber}` : item.kind === "project" ? `PROJECT ${item.spineNumber}` : item.spineLabel;
  return (
    <div className={`cover ${compact ? "compact" : ""}`} style={{ ["--cbg" as string]: item.colors.bg, ["--cfg" as string]: item.colors.fg, ["--cac" as string]: item.colors.accent }}>
      <div className="cover-banner">
        <span className="pixel">PEPPER</span>
        <span>▸ TDS · SEP 26</span>
      </div>
      <div className="cover-art"><Art art={item.art} /></div>
      <div className="cover-title">
        <div className="cover-kicker mono">{label}</div>
        <div className="cover-name display">{item.title}</div>
        <div className="cover-sub">{item.subtitle}</div>
      </div>
      <div className="cover-rating mono" aria-hidden>{item.kind === "ga" ? "GA" : item.kind === "project" ? "PR" : "EX"}</div>
      {item.status === "soon" && <div className="shrinkwrap" aria-hidden><span>COMING SOON</span></div>}
      <div className="cover-gloss" aria-hidden />
    </div>
  );
}
