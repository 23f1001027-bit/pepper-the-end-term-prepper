"use client";
import { useState } from "react";
import { Narrator, Tip, VizHead } from "../kit";
import { Toggle } from "../w3/ui";

const DEPS = [
  { name: "fastapi", locked: "0.115.4", latest: "0.115.4", vuln: false },
  { name: "requests", locked: "2.31.0", latest: "2.32.3", vuln: true, adv: "6 known advisories (fixed in newer versions)" },
  { name: "colorlog-pro", locked: "1.4.0", latest: "1.4.1", vuln: false, poisoned: true },
  { name: "pydantic", locked: "2.9.2", latest: "2.9.2", vuln: false },
];

export function SupplyChainVisual() {
  const [lock, setLock] = useState(false);
  const [noScripts, setNoScripts] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [checked, setChecked] = useState(false);
  // Without a lockfile you get the newest version, including last night's poisoned 1.4.1.
  const gotPoison = !lock;
  const ran = gotPoison && !noScripts;
  return (
    <div className="viz">
      <VizHead
        title="what you actually ship"
        how={<>Last night, someone published a poisoned <code>colorlog-pro 1.4.1</code> with an install script. Turn on the defences, then scan your{" "}
          <Tip tip="Software Bill of Materials: an ingredient list of every package and exact version in your software.">SBOM</Tip>.</>}
      />
      <div className="vx-cols">
        <Toggle on={lock} set={(v) => { setLock(v); setScanned(false); }}>install exactly what the lockfile says</Toggle>
        <Toggle on={noScripts} set={setNoScripts}>don&apos;t run install scripts you haven&apos;t reviewed</Toggle>
      </div>
      <div className="vx-table-wrap">
        <table className="vx-table">
          <thead><tr><th>package</th><th>installed</th><th>{scanned ? "advisory check" : ""}</th></tr></thead>
          <tbody>
            {DEPS.map((d) => {
              const v = lock ? d.locked : d.latest;
              const poison = d.poisoned && !lock;
              return (
                <tr key={d.name}>
                  <td className="mono">{d.name}</td>
                  <td className={poison ? "lost" : ""} style={poison ? { textDecoration: "none", color: "var(--bad)", fontWeight: 700 } : undefined}>{v}{poison ? " ☠ poisoned" : ""}</td>
                  <td>{scanned ? (d.vuln && lock ? <span className="vx-pill warn">{d.adv}</span> : poison ? <span className="vx-pill bad">malicious release (reported)</span> : <span className="vx-pill good">no known issues</span>) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={`vx-box ${ran ? "bad" : "good"}`}>
        <span className="vx-h">npm install / pip install just now</span>
        <b>{ran ? "☠ install script ran: copied your tokens and used them to publish poisoned versions of YOUR packages" : gotPoison ? "poisoned package downloaded, but its script never ran" : "installed the pinned, known-good versions"}</b>
      </div>
      <div className="vx-row">
        <button type="button" className="btn sm yellow" onClick={() => setScanned(true)}>Scan SBOM against an advisory database</button>
        <button type="button" className="btn sm ghost" onClick={() => setChecked(true)}>An AI suggested “fastjson-helper”. Does it exist?</button>
      </div>
      {checked && <div className="vx-box warn"><span className="vx-h">registry lookup</span><span>404: no such package. The AI invented it, and anyone could register that name with malware inside (“slopsquatting”).</span></div>}
      <Narrator k={`${lock}${noScripts}${scanned}${checked}`} tone={ran ? "bad" : "good"}>
        {ran ? "One plain install was enough. Install scripts run code on your machine, and stolen long-lived tokens are how worms like this spread."
          : scanned && lock ? "Clean install, and the scan still found a known issue in requests 2.31.0. An advisory means 'this version has a problem', not 'you're hacked': check if you use that code, upgrade, re-lock, re-scan."
          : lock ? "The lockfile pinned last week's safe version, with matching hashes, so the poisoned release never arrived."
          : "Not running the script saved you this time, but you still have a poisoned package on disk. Pin with a lockfile too."}
      </Narrator>
    </div>
  );
}
