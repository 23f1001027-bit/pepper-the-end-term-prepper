"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { computeAchievements, computeXP, levelFor, NO_COMMUNITY, type CommunityStats, type NoteMap, type ProgressMap } from "@/lib/progress";
import { OUTLINE } from "@/content/outline.gen";
import { signOutAction } from "@/app/actions";
import { HEAL_EVENT } from "@/lib/boot";
import { carryKey, clearPrivate, drafts, type Draft, LEGACY_GUEST, pendingKey, readJSON, writeJSON } from "@/lib/browser";

/** name is null until they've picked one (see NamePrompt). */
type User = { email: string; name: string | null; createdAt: string | null };
/** Pages are static, so the browser finds out who you are after loading. "error" = signed-in state unknown. */
type Status = "loading" | "guest" | "member";

export type Votes = { up: number; down: number; my: number };

type Ctx = {
  status: Status;
  /** Definitely signed in / definitely not. Both are false while loading. */
  signedIn: boolean;
  guest: boolean;
  loaded: boolean;
  error: string | null;
  /** False while a save is failing and being retried. */
  online: boolean;
  user: User | null;
  progress: ProgressMap;
  notes: NoteMap;
  xp: number;
  level: ReturnType<typeof levelFor>;
  setProgress: (key: string, value: unknown) => void;
  clearProgress: (opts: { keys?: string[]; prefix?: string }) => Promise<void>;
  saveNote: (scope: string, body: string, isPublic: boolean, quiet?: boolean) => Promise<boolean>;
  deleteNote: (scope: string) => Promise<void>;
  /** Picks a display name, for good. Resolves to what went wrong, or null if it worked. */
  chooseName: (name: string) => Promise<string | null>;
  /** Saves whatever is still unsaved, then signs out. Asks first if something would be lost. */
  leave: () => Promise<void>;
  community: CommunityStats;
  /** Thumbs up (1), down (-1) or taken back (0) on a classmate's tip. Resolves to the new totals, or null if it failed. */
  vote: (id: string, value: number) => Promise<Votes | null>;
  toast: (msg: string, icon?: string) => void;
};

const PepperCtx = createContext<Ctx | null>(null);

const FLUSH_MS = 4000; // collect a few seconds of clicks into one request (a copy waits in this browser meanwhile)
const healedKey = "pepper-healed";
const RETRY_MS = [3000, 6000, 12000, 30000];

class ApiError extends Error {
  constructor(msg: string, public status: number) { super(msg); }
}

async function api(path: string, method: string, body?: unknown, keepalive = false) {
  const res = await fetch(path, {
    method,
    keepalive,
    signal: keepalive ? undefined : AbortSignal.timeout(20_000), // a request that hangs counts as failed, so it gets retried
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  return data;
}

export function PepperProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgressState] = useState<ProgressMap>({});
  const [notes, setNotes] = useState<NoteMap>({});
  const [community, setCommunity] = useState<CommunityStats>(NO_COMMUNITY);
  const [toastState, setToast] = useState<{ msg: string; icon?: string; id: number } | null>(null);
  const seenAchievements = useRef<Set<string> | null>(null);
  const loaded = status !== "loading";
  const signedIn = status === "member";

  const toast = useCallback((msg: string, icon?: string) => setToast({ msg, icon, id: Date.now() }), []);

  useEffect(() => {
    if (!toastState) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toastState]);

  // ---------- Saving progress: queued, batched, retried ----------
  const email = useRef<string | null>(null);
  const pending = useRef(new Map<string, unknown>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tries = useRef(0);
  const chain = useRef<Promise<unknown>>(Promise.resolve()); // keeps saves and deletes in order

  /** A copy of what hasn't reached the server yet, so a crash or outage doesn't lose it. */
  const backup = useCallback(() => {
    if (email.current) writeJSON(localStorage, pendingKey(email.current), pending.current.size ? Object.fromEntries(pending.current) : null);
  }, []);

  const flush = useCallback((keepalive = false) => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const batch = [...pending.current].slice(0, 200);
    if (!email.current || !batch.length) return chain.current;
    const send = async () => {
      // Skip anything cleared or changed while we were waiting our turn.
      const items = batch.filter(([k, v]) => pending.current.get(k) === v).map(([key, value]) => ({ key, value }));
      if (!items.length) return;
      try {
        await api("/api/progress", "POST", { items }, keepalive);
        for (const it of items) if (pending.current.get(it.key) === it.value) pending.current.delete(it.key);
        tries.current = 0;
        setOnline(true);
        backup();
        if (pending.current.size) schedule(FLUSH_MS);
      } catch (e) {
        const s = (e as ApiError).status;
        if (s === 401) setToast({ msg: "You've been signed out. Sign in again to keep saving.", icon: "⚠️", id: Date.now() });
        setOnline(false);
        schedule(RETRY_MS[Math.min(tries.current++, RETRY_MS.length - 1)]);
      }
    };
    // Leaving the page: don't wait in the queue, there's no time.
    return keepalive ? send() : (chain.current = chain.current.then(send));
  }, [backup]); // eslint-disable-line react-hooks/exhaustive-deps

  const schedule = useCallback((ms: number) => {
    if (!timer.current) timer.current = setTimeout(() => { timer.current = null; flush(); }, ms);
  }, [flush]);

  useEffect(() => {
    const leave = () => { if (document.visibilityState === "hidden") flush(true); };
    const back = () => { tries.current = 0; flush(); };
    document.addEventListener("visibilitychange", leave);
    window.addEventListener("pagehide", leave);
    window.addEventListener("online", back);
    return () => {
      document.removeEventListener("visibilitychange", leave);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("online", back);
    };
  }, [flush]);

  // ---------- Who am I? ----------
  const guestProgress = useRef(progress);
  guestProgress.current = progress;
  const path = usePathname();
  const lastPath = useRef(path);
  const [asks, setAsks] = useState(0);
  // Coming back from the sign-in page without a full page load: ask again, and bring this visit's progress along.
  useEffect(() => {
    if (lastPath.current === "/signin" && path !== "/signin" && !email.current) setAsks((n) => n + 1);
    lastPath.current = path;
  }, [path]);
  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    const load = () => {
      api("/api/me", "GET")
        .then((d) => {
          if (cancelled) return;
          // Older versions of Pepper kept guest progress in the browser; "carry" is a guest who is signing in right now.
          const legacy = readJSON<ProgressMap>(localStorage, LEGACY_GUEST) ?? {};
          const carried = { ...legacy, ...(readJSON<ProgressMap>(sessionStorage, carryKey) ?? {}), ...guestProgress.current };
          if (!d.user) {
            if (asks) return; // still a guest: nothing to change
            // Mid sign-in (or a failed one): keep what they did. Any other fresh load starts empty.
            const healed = sessionStorage.getItem(healedKey);
            sessionStorage.removeItem(healedKey);
            const signing = location.pathname === "/signin" || !!healed;
            if (!signing) sessionStorage.removeItem(carryKey);
            setProgressState(signing ? carried : legacy);
            setStatus("guest");
            return;
          }
          email.current = d.user.email;
          const map: ProgressMap = Object.fromEntries(d.progress.map((p: any) => [p.key, { value: p.value, updatedAt: p.updatedAt }]));
          const now = new Date().toISOString();
          for (const [k, v] of Object.entries(carried)) {
            if (!map[k] || map[k].updatedAt < v.updatedAt) { map[k] = v; pending.current.set(k, v.value); }
          }
          for (const [k, v] of Object.entries(readJSON<Record<string, unknown>>(localStorage, pendingKey(d.user.email)) ?? {})) {
            map[k] = { value: v, updatedAt: now };
            pending.current.set(k, v);
          }
          backup();
          localStorage.removeItem(LEGACY_GUEST);
          sessionStorage.removeItem(carryKey);
          setUser(d.user);
          setProgressState(map);
          setNotes(Object.fromEntries(d.notes.map((n: any) => [n.scope, { body: n.body, isPublic: n.isPublic, updatedAt: n.updatedAt }])));
          setCommunity(d.community ?? NO_COMMUNITY);
          setError(null);
          setStatus("member");
          if (pending.current.size) flush();
        })
        .catch((e) => {
          if (cancelled) return;
          setError(e.message);
          // Don't pretend someone is a guest because the network blinked: try again.
          setTimeout(() => !cancelled && load(), Math.min(30_000, 1500 * 2 ** attempt++) * (0.7 + Math.random() * 0.6));
        });
    };
    load();
    return () => { cancelled = true; };
  }, [asks]); // eslint-disable-line react-hooks/exhaustive-deps

  // A guest leaving through the sign-in page takes this visit's progress with them.
  useEffect(() => {
    if (status !== "guest") return;
    const stash = () => {
      if (location.pathname === "/signin" && Object.keys(guestProgress.current).length) writeJSON(sessionStorage, carryKey, guestProgress.current);
    };
    // If Pepper has to restart itself, a guest's answers come back with the page.
    const heal = () => { writeJSON(sessionStorage, carryKey, guestProgress.current); sessionStorage.setItem(healedKey, "1"); };
    window.addEventListener("pagehide", stash);
    window.addEventListener(HEAL_EVENT, heal);
    return () => { window.removeEventListener("pagehide", stash); window.removeEventListener(HEAL_EVENT, heal); };
  }, [status]);

  const xp = useMemo(() => computeXP(progress, notes), [progress, notes]);
  const level = useMemo(() => levelFor(xp), [xp]);

  // Celebrate newly unlocked achievements (not the ones you already had on load).
  useEffect(() => {
    if (!loaded) return;
    const unlocked = computeAchievements(progress, notes, Object.values(OUTLINE), community).filter((a) => a.unlocked);
    if (!seenAchievements.current) {
      seenAchievements.current = new Set(unlocked.map((a) => a.id));
      return;
    }
    for (const a of unlocked) {
      if (!seenAchievements.current.has(a.id)) {
        seenAchievements.current.add(a.id);
        toast(`Achievement unlocked: ${a.title}`, a.icon);
      }
    }
  }, [progress, notes, community, loaded, toast]);

  const prevLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (prevLevel.current !== null && level.index > prevLevel.current) toast(`Heat level up! You're now a ${level.name}`, "🌶️");
    prevLevel.current = level.index;
  }, [level.index, level.name, loaded, toast]);

  const setProgress = useCallback((key: string, value: unknown) => {
    setProgressState((p) => ({ ...p, [key]: { value, updatedAt: new Date().toISOString() } }));
    if (!email.current) return; // guests: in memory only, gone on refresh
    pending.current.set(key, value);
    backup();
    schedule(FLUSH_MS);
  }, [backup, schedule]);

  const clearProgress = useCallback(
    async (opts: { keys?: string[]; prefix?: string }) => {
      const hit = (k: string) => !!opts.keys?.includes(k) || (!!opts.prefix && k.startsWith(opts.prefix));
      setProgressState((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !hit(k))));
      for (const k of [...pending.current.keys()]) if (hit(k)) pending.current.delete(k);
      backup();
      if (!email.current) return;
      const del = async () => {
        try {
          await api("/api/progress", "DELETE", opts);
        } catch (e: any) {
          toast(`Couldn't reset: ${e.message}`, "⚠️");
        }
      };
      await (chain.current = chain.current.then(del));
    },
    [backup, toast],
  );

  const saveNote = useCallback(
    async (scope: string, body: string, isPublic: boolean, quiet = false) => {
      try {
        const d = await api("/api/notes", "POST", { scope, text: body, isPublic }, quiet && body.length < 50_000);
        setNotes((n) => {
          const next = { ...n };
          if (!body.trim()) delete next[scope];
          else next[scope] = { body, isPublic, updatedAt: d.updatedAt ?? new Date().toISOString() };
          return next;
        });
        return true;
      } catch (e: any) {
        if (!quiet) toast(`Note not saved: ${e.message}`, "⚠️");
        return false;
      }
    },
    [toast],
  );

  const deleteNote = useCallback(
    async (scope: string) => {
      setNotes((n) => {
        const next = { ...n };
        delete next[scope];
        return next;
      });
      try {
        await api("/api/notes", "DELETE", { scope });
      } catch (e: any) {
        toast(`Couldn't delete: ${e.message}`, "⚠️");
      }
    },
    [toast],
  );

  const vote = useCallback(
    async (id: string, value: number) => {
      try {
        const { cast, ...votes } = (await api("/api/notes/vote", "POST", { id, value })) as Votes & { cast: number };
        setCommunity((c) => ({ ...c, cast }));
        return votes;
      } catch (e) {
        toast((e as Error).message, "⚠️");
        return null;
      }
    },
    [toast],
  );

  const chooseName = useCallback(async (name: string) => {
    try {
      const d = await api("/api/account/name", "POST", { name });
      setUser((u) => (u ? { ...u, name: d.name } : u));
      return null;
    } catch (e) {
      const { status, message } = e as ApiError;
      return status ? message : "Couldn't reach Pepper. Check your connection and try again.";
    }
  }, []);

  const noteMap = useRef(notes);
  noteMap.current = notes;
  const leaving = useRef(false);
  const leave = useCallback(async () => {
    const who = email.current;
    if (leaving.current || !who) return;
    leaving.current = true;
    try {
      for (let before = -1; pending.current.size && pending.current.size !== before; ) {
        before = pending.current.size;
        await flush();
      }
      for (const { key, scope, draft } of drafts(who)) {
        const stored = noteMap.current[scope];
        if (stored && draft.at <= stored.updatedAt) continue; // written over on another device: not ours to overwrite
        if ((await saveNote(scope, draft.body, draft.isPublic, true)) && readJSON<Draft>(localStorage, key)?.at === draft.at) writeJSON(localStorage, key, null);
      }
      const left = drafts(who).length + pending.current.size;
      if (left && !window.confirm("Some of your latest changes couldn't be saved. If you sign out now, they'll be lost. Sign out anyway?")) return;
      clearPrivate(who);
      await signOutAction();
      window.location.assign("/");
    } finally {
      leaving.current = false;
    }
  }, [flush, saveNote]);

  const value: Ctx = {
    status, signedIn, guest: status === "guest", loaded, error, online, user, progress, notes, xp, level,
    setProgress, clearProgress, saveNote, deleteNote, chooseName, leave, toast, community, vote,
  };

  return (
    <PepperCtx.Provider value={value}>
      {children}
      {toastState && (
        <div className="toast" role="status" key={toastState.id}>
          {toastState.icon && <span aria-hidden>{toastState.icon}</span>}
          {toastState.msg}
        </div>
      )}
    </PepperCtx.Provider>
  );
}

export function usePepper() {
  const c = useContext(PepperCtx);
  if (!c) throw new Error("usePepper must be used inside PepperProvider");
  return c;
}
