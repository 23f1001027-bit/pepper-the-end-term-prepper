export const SCOPE_RE = /^[a-z0-9][a-z0-9:/_-]{0,119}$/;
export const KEY_RE = /^[a-z0-9][a-z0-9:/_.-]{0,159}$/;
export const NAME_MAX = 40;

export function cleanName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const n = name.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return n.length ? n : null;
}

export const DISPLAY_NAME_MAX = 24;
const RESERVED = new Set(["you", "aclassmate", "classmate", "guest", "admin", "administrator", "moderator", "pepper", "carlos", "claude", "null", "undefined"]);

/**
 * Checks a display name someone wants. `key` is what has to be unique: capitals, spaces, dots and dashes don't count,
 * so "Chilli Fan", "chilli.fan" and "CHILLIFAN" are the same name.
 */
export function checkDisplayName(raw: unknown): { name: string; key: string } | { error: string } {
  if (typeof raw !== "string") return { error: "Please enter a name." };
  const name = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
  if ([...name].length > DISPLAY_NAME_MAX) return { error: `Please keep it to ${DISPLAY_NAME_MAX} characters.` };
  if (!/^[\p{L}\p{M}\p{N}\u200c\u200d ._'’-]*$/u.test(name)) return { error: "Letters, numbers, spaces and . _ - ' only, please." };
  const key = name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
  if ([...key].length < 2) return { error: "Please use at least 2 letters or numbers." };
  if (RESERVED.has(key)) return { error: "That name is taken. Try another one." };
  return { name, key };
}

export function allowedDomain() {
  return (process.env.ALLOWED_EMAIL_DOMAIN || "ds.study.iitm.ac.in").toLowerCase();
}

export function isAllowedEmail(email: unknown): email is string {
  return typeof email === "string" && email.toLowerCase().endsWith("@" + allowedDomain()) && email.length < 120;
}
