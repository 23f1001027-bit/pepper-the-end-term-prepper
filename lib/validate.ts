export const SCOPE_RE = /^[a-z0-9][a-z0-9:/_-]{0,119}$/;
export const KEY_RE = /^[a-z0-9][a-z0-9:/_.-]{0,159}$/;
export const NOTE_MAX = 6000;
export const NAME_MAX = 40;

export function cleanName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const n = name.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return n.length ? n : null;
}

export function allowedDomain() {
  return (process.env.ALLOWED_EMAIL_DOMAIN || "ds.study.iitm.ac.in").toLowerCase();
}

export function isAllowedEmail(email: unknown): email is string {
  return typeof email === "string" && email.toLowerCase().endsWith("@" + allowedDomain()) && email.length < 120;
}
