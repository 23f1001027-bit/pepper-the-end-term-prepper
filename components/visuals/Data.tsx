"use client";
import { useState } from "react";

const CP1252: Record<string, number> = { "’": 0x92, "„": 0x84, "Ÿ": 0x9f, "€": 0x80, "é": 0xe9, "A": 0x41, "₹": -1 };
const CHARS = ["A", "é", "’", "„", "Ÿ", "€", "₹"];
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

function utf8(ch: string) { return Array.from(new TextEncoder().encode(ch)).map(hex); }
function utf16le(ch: string) {
  const out: string[] = [];
  for (let i = 0; i < ch.length; i++) { const c = ch.charCodeAt(i); out.push(hex(c & 0xff), hex(c >> 8)); }
  return out;
}

export function DataVisual() {
  const [ch, setCh] = useState("’");
  const cp = CP1252[ch];
  const rows = [
    { enc: "CP-1252", bytes: cp >= 0 ? [hex(cp)] : null, note: cp >= 0 ? "1 byte" : "not representable!" },
    { enc: "UTF-8", bytes: utf8(ch), note: `${utf8(ch).length} byte${utf8(ch).length > 1 ? "s" : ""}` },
    { enc: "UTF-16LE", bytes: utf16le(ch), note: "2 bytes" },
  ];
  return (
    <div className="viz viz-data">
      <div className="viz-label mono">Interactive · same character, different bytes</div>
      <div className="charpick">
        {CHARS.map((c) => (
          <button key={c} className={c === ch ? "on" : ""} onClick={() => setCh(c)} aria-pressed={c === ch}>{c}</button>
        ))}
      </div>
      <div className="bytes">
        {rows.map((r) => (
          <div key={r.enc} className="bytes-row">
            <span className="mono bytes-enc">{r.enc}</span>
            <span className="bytes-cells">{r.bytes ? r.bytes.map((b, i) => <i key={i} className="mono">{b}</i>) : <i className="mono na">✗</i>}</span>
            <span className="mono faint">{r.note}</span>
          </div>
        ))}
      </div>
      <div className="sock-sort">
        <div className="viz-label mono">GROUP BY = sorting socks into piles, then averaging each pile</div>
        <div className="socks">
          <div className="pile"><b className="mono">Sales</b><span>50k</span><span>70k</span><span>90k</span><em className="mono">AVG 70k</em></div>
          <div className="pile hr"><b className="mono">HR</b><span>60k</span><span>64k</span><em className="mono">AVG 62k</em></div>
          <div className="pile all"><b className="mono">no GROUP BY</b><span>all 5</span><em className="mono">AVG 66.8k</em></div>
        </div>
      </div>
    </div>
  );
}
