import { archived } from "./dates";

/** Fetches JSON, trying again a few times if the server is having a moment. Client mistakes (4xx) aren't retried. */
export async function getJSON<T>(url: string, tries = 4): Promise<T> {
  if (archived) return (await (await import("./demo")).demoApi(url)) as T;
  for (let i = 1; ; i++) {
    let status = 0;
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (r.ok) return (await r.json()) as T;
      status = r.status;
    } catch { /* offline, timed out or cut off: try again */ }
    if (i >= tries || (status >= 400 && status < 500)) throw new Error(`Couldn't load (${status || "no connection"})`);
    await new Promise((res) => setTimeout(res, 700 * 2 ** (i - 1) * (0.7 + Math.random() * 0.6)));
  }
}
