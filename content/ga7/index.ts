import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaQuestions } from "./ga-questions";
import { gaPractice } from "./ga-practice";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-7";

export const ga7: WeekContent = {
  slug: "ga7",
  intro: [
    "Week 7 is about **security, from the web up**: how apps actually get broken, and how to fix the bug, test the fix and report it. Everything offensive happens only on targets you own or are given.",
    "Start with the five **must-know** ideas. Each has a picture you can poke. Then come two ideas the **graded assignment** adds, and a few optional extras.",
  ],
  outcomes: [
    { title: "Know the rules", detail: "Say what you may test, what's never allowed, and how to report a real finding." },
    { title: "Stop injection", detail: "Spot input turning into code, and fix it with parameters and escaping." },
    { title: "Check access", detail: "Add server-side ownership checks and test with a second user." },
    { title: "Verify tokens", detail: "Signature with a fixed algorithm, plus exp, aud and iss, and say exactly why a bad one fails." },
    { title: "Handle secrets", detail: "Keep them out of code, and rotate first when one leaks." },
    { title: "Score a bug", detail: "Turn a description into a CVSS vector, a score and a rating." },
  ],
  concepts,
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Week 7 overview", url: `${W}/` },
        { label: "Rules of engagement", url: `${W}/00-rules-of-engagement/` },
        { label: "Lab setup", url: `${W}/01-lab-setup/` },
        { label: "OWASP Top 10 (2025)", url: `${W}/02-owasp-top-10-2025/` },
        { label: "Injection and XSS", url: `${W}/03-injection-and-xss/` },
        { label: "Access control: IDOR, SSRF, CSRF", url: `${W}/04-access-control-idor-ssrf-csrf/` },
        { label: "Authentication, sessions and JWT", url: `${W}/05-authentication-sessions-jwt/` },
        { label: "Cryptography and TLS", url: `${W}/06-cryptography-and-tls/` },
        { label: "Secrets management", url: `${W}/07-secrets-management/` },
        { label: "Dependency security and SBOMs", url: `${W}/08-dependency-security-sbom/` },
        { label: "Bug bounties", url: `${W}/09-bug-bounty/` },
        { label: "Privacy basics", url: `${W}/10-privacy-basics/` },
        { label: "GA7 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga7" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "OWASP Top 10:2025", url: "https://owasp.org/Top10/2025/", note: "the official list" },
        { label: "CVSS v3.1 calculator", url: "https://www.first.org/cvss/calculator/3.1", note: "check your own scores" },
        { label: "jwt.io", url: "https://jwt.io", note: "decode a token and watch the signature fail when you edit it" },
      ],
    },
  ],
};
