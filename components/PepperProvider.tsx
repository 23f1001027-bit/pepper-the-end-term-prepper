"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { computeAchievements, computeXP, levelFor, type NoteMap, type ProgressMap } from "@/lib/progress";
import { CONTENT } from "@/content/registry";

type User = { email: string; name: string; createdAt: string | null };

type Ctx = {
  signedIn: boolean;
  loaded: boolean;
  error: string | null;
  user: User | null;
  progress: ProgressMap;
  notes: NoteMap;
  xp: number;
  level: ReturnType<typeof levelFor>;
  setProgress: (key: string, value: unknown) => Promise<void>;
  clearProgress: (opts: { keys?: string[]; prefix?: string }) => Promise<void>;
  saveNote: (scope: string, body: string, isPublic: boolean) => Promise<boolean>;
  deleteNote: (scope: string) => Promise<void>;
  setName: (name: string) => Promise<string | null>;
  toast: (msg: string, icon?: string) => void;
};

const PepperCtx = createContext<Ctx | null>(null);

/** Signed-out visitors: progress lives only in this browser (never sent anywhere until they sign in). */
const GUEST_KEY = "pepper-guest-progress";
function readGuest(): ProgressMap {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function writeGuest(p: ProgressMap) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked — progress just won't persist */
  }
}

async function api(path: string, method: string, body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function PepperProvider({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgressState] = useState<ProgressMap>({});
  const [notes, setNotes] = useState<NoteMap>({});
  const [toastState, setToast] = useState<{ msg: string; icon?: string; id: number } | null>(null);
  const seenAchievements = useRef<Set<string> | null>(null);

  const toast = useCallback((msg: string, icon?: string) => setToast({ msg, icon, id: Date.now() }), []);

  useEffect(() => {
    if (!toastState) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toastState]);

  useEffect(() => {
    if (!signedIn) {
      setProgressState(readGuest());
      setLoaded(true);
      return;
    }
    let cancelled = false;
    api("/api/me", "GET")
      .then(async (d) => {
        if (cancelled) return;
        setUser(d.user);
        const server: ProgressMap = Object.fromEntries(d.progress.map((p: any) => [p.key, { value: p.value, updatedAt: p.updatedAt }]));
        // Carry over anything done while signed out, then forget the local copy.
        const guest = readGuest();
        const carry = Object.entries(guest).filter(([k, v]) => !server[k] || server[k].updatedAt < v.updatedAt);
        if (carry.length) {
          try {
            await api("/api/progress", "POST", { items: carry.map(([key, v]) => ({ key, value: v.value })) });
            for (const [k, v] of carry) server[k] = v;
          } catch {
            /* keep the local copy for next time */
          }
        }
        if (Object.keys(guest).length) localStorage.removeItem(GUEST_KEY);
        if (cancelled) return;
        setProgressState(server);
        setNotes(Object.fromEntries(d.notes.map((n: any) => [n.scope, { body: n.body, isPublic: n.isPublic, updatedAt: n.updatedAt }])));
        setLoaded(true);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e.message);
          setLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  const xp = useMemo(() => computeXP(progress, notes), [progress, notes]);
  const level = useMemo(() => levelFor(xp), [xp]);

  // Celebrate newly unlocked achievements (not the ones you already had on load).
  useEffect(() => {
    if (!loaded) return;
    const unlocked = computeAchievements(progress, notes, Object.values(CONTENT)).filter((a) => a.unlocked);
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
  }, [progress, notes, loaded, toast]);

  const prevLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (prevLevel.current !== null && level.index > prevLevel.current) toast(`Heat level up! You're now a ${level.name}`, "🌶️");
    prevLevel.current = level.index;
  }, [level.index, level.name, loaded, toast]);

  const setProgress = useCallback(
    async (key: string, value: unknown) => {
      const now = new Date().toISOString();
      if (!signedIn) {
        setProgressState((p) => {
          const next = { ...p, [key]: { value, updatedAt: now } };
          writeGuest(next);
          return next;
        });
        return;
      }
      setProgressState((p) => ({ ...p, [key]: { value, updatedAt: now } }));
      try {
        await api("/api/progress", "POST", { key, value });
      } catch (e: any) {
        toast(`Couldn't save: ${e.message}`, "⚠️");
      }
    },
    [signedIn, toast],
  );

  const clearProgress = useCallback(
    async (opts: { keys?: string[]; prefix?: string }) => {
      setProgressState((p) => {
        const n = { ...p };
        for (const k of Object.keys(n)) {
          if ((opts.keys && opts.keys.includes(k)) || (opts.prefix && k.startsWith(opts.prefix))) delete n[k];
        }
        if (!signedIn) writeGuest(n);
        return n;
      });
      if (!signedIn) return;
      try {
        await api("/api/progress", "DELETE", opts);
      } catch (e: any) {
        toast(`Couldn't reset: ${e.message}`, "⚠️");
      }
    },
    [signedIn, toast],
  );

  const saveNote = useCallback(
    async (scope: string, body: string, isPublic: boolean) => {
      try {
        const d = await api("/api/notes", "POST", { scope, text: body, isPublic });
        setNotes((n) => {
          const next = { ...n };
          if (!body.trim()) delete next[scope];
          else next[scope] = { body, isPublic, updatedAt: d.updatedAt ?? new Date().toISOString() };
          return next;
        });
        return true;
      } catch (e: any) {
        toast(`Note not saved: ${e.message}`, "⚠️");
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

  const setName = useCallback(
    async (name: string) => {
      try {
        const d = await api("/api/account", "PATCH", { name });
        setUser((u) => (u ? { ...u, name: d.name } : u));
        window.dispatchEvent(new CustomEvent("pepper:name", { detail: d.name }));
        return d.name as string;
      } catch (e: any) {
        toast(e.message, "⚠️");
        return null;
      }
    },
    [toast],
  );

  const value: Ctx = {
    signedIn, loaded, error, user, progress, notes, xp, level,
    setProgress, clearProgress, saveNote, deleteNote, setName, toast,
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
