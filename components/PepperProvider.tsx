"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { computeAchievements, computeXP, levelFor, NO_COMMUNITY, type CommunityStats, type NoteMap, type ProgressMap } from "@/lib/progress";
import { OUTLINE } from "@/content/outline.gen";
import { signOutAction } from "@/app/actions";
import { archived } from "@/lib/dates";
import { noteFits } from "@/lib/richnote";
import { HEAL_EVENT } from "@/lib/boot";
import { afterThis, getEvery, hearEvery, onEvery, slotWait } from "@/lib/saver";
import { carryKey, clearPrivate, copyKey, draftKey, drafts, findCopy, type Draft, LEGACY_GUEST, ownVotes, pendingKey, readJSON, supersedes, votesKey, writeJSON } from "@/lib/browser";

/** name is null until they've picked one (see NamePrompt). */
type User = { email: string; name: string | null; createdAt: string | null };
/** Pages are static, so the browser finds out who you are after loading. "error" = signed-in state unknown. */
type Status = "loading" | "guest" | "member";

/** What this browser remembers between visits. syncedAt = the server's clock when it last sent us everything. */
type Copy = { user: User; notes: NoteMap; progress: ProgressMap; community: CommunityStats; syncedAt: string };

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
  /** Minutes between shared save times while the database is being spared; 0 = saving as you go. */
  every: number;
  user: User | null;
  progress: ProgressMap;
  notes: NoteMap;
  xp: number;
  level: ReturnType<typeof levelFor>;
  setProgress: (key: string, value: unknown) => void;
  clearProgress: (opts: { keys?: string[]; prefix?: string }) => void;
  /** "held" = safe on this device, goes to the account at the next shared save time. now = don't wait for that. */
  saveNote: (scope: string, body: string, isPublic: boolean, quiet?: boolean, now?: boolean) => Promise<boolean | "held">;
  deleteNote: (scope: string) => Promise<void>;
  /** Picks a display name, for good. Resolves to what went wrong, or null if it worked. */
  chooseName: (name: string) => Promise<string | null>;
  /** Sends everything waiting on this device without waiting for the next save time. */
  saveNow: () => Promise<void>;
  /** Saves whatever is still unsaved, then signs out. Asks first if something would be lost. */
  leave: () => Promise<void>;
  forget: () => void;
  community: CommunityStats;
  /** Classmates can see this one, as far as the account knows. */
  isShared: (scope: string) => boolean;
  /** Thumbs up (1), down (-1) or taken back (0) on a classmate's tip; before = what it was. Sent at the next save time. */
  vote: (id: string, value: number, before: number) => void;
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
  if (archived) { const d = await (await import("@/lib/demo")).demoApi(path, method, body); hearEvery(d.every); return d; }
  const res = await fetch(path, {
    method,
    keepalive,
    signal: keepalive ? undefined : AbortSignal.timeout(20_000), // a request that hangs counts as failed, so it gets retried
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  hearEvery(data.every);
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  return data;
}

export function PepperProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [every, setEvery] = useState(0);
  useEffect(() => { setEvery(getEvery()); return onEvery(() => setEvery(getEvery())); }, []);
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
  const noteMap = useRef(notes);
  noteMap.current = notes;
  /** What the account has, without anything still waiting on this device. */
  const account = useRef<{ notes: NoteMap; community: CommunityStats }>({ notes: {}, community: NO_COMMUNITY });
  const saveNoteRef = useRef<Ctx["saveNote"]>(async () => false);
  const sendVoteRef = useRef<(id: string) => Promise<boolean>>(async () => false);
  const leaving = useRef(false);
  const gone = useRef(false);
  const pending = useRef(new Map<string, unknown>()); // null = delete it
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tries = useRef(0);
  const chain = useRef<Promise<unknown>>(Promise.resolve()); // keeps saves and deletes in order

  /** A copy of what hasn't reached the server yet, so a crash or outage doesn't lose it. */
  const backup = useCallback(() => {
    if (email.current) writeJSON(localStorage, pendingKey(email.current), pending.current.size ? Object.fromEntries(pending.current) : null);
  }, []);

  const flush = useCallback((keepalive = false, now = false) => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const wait = now || !pending.current.size ? 0 : slotWait();
    if (wait) { if (!keepalive) schedule(wait); return chain.current; } // it's in this browser until then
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
  const syncedAt = useRef<string | null>(null);
  const behind = useRef(false); // another device may have changed something since we last asked the server
  const userRef = useRef(user);
  userRef.current = user;

  const waitingVotes = () => (email.current ? Object.entries(ownVotes(email.current)).filter(([, v]) => v.waiting) : []);
  const withVotes = (c: CommunityStats) => ({ ...c, cast: waitingVotes().reduce((n, [, v]) => n + +(v.my !== 0) - +!!v.was, c.cast) });

  /** Puts someone's data on screen: what the server (or this browser's copy) has, with anything not saved yet on top. */
  const show = useCallback((c: Copy) => {
    const map = { ...c.progress };
    const now = new Date().toISOString();
    if (!email.current) {
      // Older versions of Pepper kept guest progress in the browser; "carry" is a guest who is signing in right now.
      const carried = { ...readJSON<ProgressMap>(localStorage, LEGACY_GUEST), ...readJSON<ProgressMap>(sessionStorage, carryKey), ...guestProgress.current };
      email.current = c.user.email;
      for (const [k, v] of Object.entries(readJSON<Record<string, unknown>>(localStorage, pendingKey(c.user.email)) ?? {})) pending.current.set(k, v);
      for (const [k, v] of Object.entries(carried)) {
        if (!pending.current.has(k) && (!map[k] || map[k].updatedAt < v.updatedAt)) { map[k] = v; pending.current.set(k, v.value); }
      }
      localStorage.removeItem(LEGACY_GUEST);
      sessionStorage.removeItem(carryKey);
      backup();
    }
    for (const [k, v] of pending.current) { if (v === null) delete map[k]; else map[k] = { value: v, updatedAt: now }; }
    account.current = { notes: c.notes, community: c.community };
    const all = { ...c.notes };
    for (const { scope, draft } of drafts(c.user.email)) {
      if (!supersedes(draft, all[scope])) continue; // written over on another device
      if (draft.body.trim()) all[scope] = { body: draft.body, isPublic: draft.isPublic, updatedAt: draft.at, held: true };
      else delete all[scope];
    }
    syncedAt.current = c.syncedAt;
    setUser(c.user);
    setProgressState(map);
    setNotes(all);
    setCommunity(withVotes(c.community));
    setError(null);
    setStatus("member");
  }, [backup]);

  /** Asks the server for our data, or just for what changed if this browser has a copy. Null = not signed in. */
  const fetchCopy = useCallback(async (have: Copy | null): Promise<Copy | null> => {
    const d = await api(`/api/me${have ? `?since=${encodeURIComponent(have.syncedAt)}` : ""}`, "GET");
    if (!d.user) return null;
    if (d.partial && have?.user.email !== d.user.email) return fetchCopy(null);
    const notes: NoteMap = d.partial ? { ...have!.notes } : {};
    const progress: ProgressMap = d.partial ? { ...have!.progress } : {};
    for (const n of d.notes) notes[n.scope] = { body: n.body, isPublic: n.isPublic, updatedAt: n.updatedAt };
    for (const p of d.progress) progress[p.key] = { value: p.value, updatedAt: p.updatedAt };
    // Different totals mean something was deleted on another device (or our copy is off): start from scratch.
    // Answers still waiting to be sent may or may not be in the server's total yet, so they get some slack.
    const unsaved = Object.entries(readJSON<object>(localStorage, pendingKey(d.user.email)) ?? {});
    const waiting = unsaved.filter(([k]) => progress[k]).length, undone = unsaved.filter(([k, v]) => v === null && !progress[k]).length;
    const extra = Object.keys(progress).length - d.totals.progress;
    if (d.partial && (Object.keys(notes).length !== d.totals.notes || extra < -undone || extra > waiting)) return fetchCopy(null);
    return { user: d.user, notes, progress, community: d.community ?? NO_COMMUNITY, syncedAt: d.now };
  }, []);

  /** Notes on this device that the account should get. The rest are older than what it has, or too long until they're trimmed. */
  const unsent = useCallback((latest?: NoteMap) => (email.current ? drafts(email.current) : []).filter(({ scope, draft }) => {
    const stored = (latest ?? noteMap.current)[scope];
    return (stored?.held || supersedes(draft, stored)) && noteFits(draft.body, stored?.held ? "" : stored?.body);
  }), []);

  /** Sends whatever is waiting on this device. `latest` = the notes the server just gave us, so nothing newer gets overwritten. */
  const sendWaiting = useCallback(async (now = false, latest?: NoteMap) => {
    for (let before = -1; pending.current.size && pending.current.size !== before; ) {
      before = pending.current.size;
      await flush(false, now);
    }
    for (const { key, scope, draft } of unsent(latest)) {
      const done = await saveNoteRef.current(scope, draft.body, draft.isPublic, true, now);
      if (done === true && readJSON<Draft>(localStorage, key)?.at === draft.at) writeJSON(localStorage, key, null);
    }
    if (now || !slotWait()) for (const [id] of waitingVotes()) if (!(await sendVoteRef.current(id))) break;
  }, [flush, unsent]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let cancelled = false;
    let attempt = 0;
    const isGuest = () => {
      if (asks) return; // still a guest: nothing to change
      const legacy = readJSON<ProgressMap>(localStorage, LEGACY_GUEST) ?? {};
      const carried = { ...legacy, ...readJSON<ProgressMap>(sessionStorage, carryKey), ...guestProgress.current };
      // Mid sign-in (or a failed one): keep what they did. Any other fresh load starts empty.
      const healed = sessionStorage.getItem(healedKey);
      sessionStorage.removeItem(healedKey);
      const signing = location.pathname === "/signin" || !!healed;
      if (!signing) sessionStorage.removeItem(carryKey);
      setProgressState(signing ? carried : legacy);
      setStatus("guest");
    };
    const useCopy = async (copy: Copy) => {
      const who = (await api("/api/me?who=1", "GET")).user?.email; // never touches the database
      if (cancelled || who !== copy.user.email) return false;
      show(copy);
      return true;
    };
    const load = async () => {
      const copy = findCopy<Copy>();
      const usable = copy?.user.name ? copy : null;
      try {
        // Between save times the copy will do, unless it's more than three days old.
        const fresh = usable && Date.now() - Date.parse(usable.syncedAt) < 72 * 3_600_000;
        if (fresh && slotWait() && (await useCopy(usable))) { behind.current = true; return; }
        if (cancelled) return;
        const got = await fetchCopy(copy);
        if (cancelled) return;
        if (!got) return isGuest();
        show(got);
        setOnline(true);
        writeJSON(localStorage, copyKey(got.user.email), got);
        void sendWaiting(!!usable && !fresh, got.notes);
      } catch (e) {
        if (cancelled) return;
        setError((e as Error).message);
        // The database may be down: carry on from the copy. Everything new waits on this device.
        if (usable && !email.current && (e as ApiError).status !== 401 && (await useCopy(usable).catch(() => false))) setOnline(false);
        // Don't pretend someone is a guest because the network blinked: try again.
        if (!cancelled) setTimeout(() => !cancelled && load(), Math.min(30_000, 1500 * 2 ** attempt++) * (0.7 + Math.random() * 0.6));
      }
    };
    load();
    return () => { cancelled = true; };
  }, [asks]); // eslint-disable-line react-hooks/exhaustive-deps

  // Remember what's on screen for next time.
  const remember = useCallback(() => {
    const u = userRef.current;
    if (!u || !syncedAt.current || gone.current) return;
    // Notes and votes the server hasn't got yet are kept separately, not in here.
    writeJSON(localStorage, copyKey(u.email), { user: u, notes: account.current.notes, progress: guestProgress.current, community: account.current.community, syncedAt: syncedAt.current });
  }, []);
  useEffect(() => {
    if (status !== "member") return;
    const t = setTimeout(remember, 800);
    return () => clearTimeout(t);
  }, [status, user, notes, progress, community, remember]);
  useEffect(() => {
    window.addEventListener("pagehide", remember);
    return () => window.removeEventListener("pagehide", remember);
  }, [remember]);

  useEffect(() => {
    let hid = 0;
    const flip = () => {
      if (document.visibilityState === "hidden") hid = Date.now();
      else if (hid && Date.now() - hid > 5 * 60_000) behind.current = true;
    };
    document.addEventListener("visibilitychange", flip);
    return () => document.removeEventListener("visibilitychange", flip);
  }, []);

  // While the database is being spared: everyone saves (and catches up with their other devices) at the same times.
  // A tab with nothing to send and nothing to catch up on stays quiet, so one left open can't keep the database awake.
  useEffect(() => {
    if (!every || status !== "member") return;
    let t: ReturnType<typeof setTimeout>;
    const run = async () => {
      if (!slotWait()) {
        let latest: NoteMap | undefined;
        const had = userRef.current && readJSON<Copy>(localStorage, copyKey(userRef.current.email));
        const waiting = pending.current.size > 0 || unsent().length > 0 || waitingVotes().length > 0;
        if (had && document.visibilityState === "visible" && (waiting || behind.current)) {
          const got = await fetchCopy(had).catch(() => null);
          if (got && got.user.email === email.current) { behind.current = false; show(got); latest = got.notes; writeJSON(localStorage, copyKey(got.user.email), got); }
        }
        await sendWaiting(false, latest);
      }
      t = setTimeout(run, afterThis());
    };
    t = setTimeout(run, slotWait() || 2000);
    return () => clearTimeout(t);
  }, [every, status, sendWaiting, unsent, fetchCopy, show]); // eslint-disable-line react-hooks/exhaustive-deps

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
    (opts: { keys?: string[]; prefix?: string }) => {
      const hit = (k: string) => !!opts.keys?.includes(k) || (!!opts.prefix && k.startsWith(opts.prefix));
      const gone = new Set([...Object.keys(guestProgress.current), ...pending.current.keys()].filter(hit));
      setProgressState((p) => Object.fromEntries(Object.entries(p).filter(([k]) => !hit(k))));
      if (!email.current || !gone.size) return;
      for (const k of gone) pending.current.set(k, null);
      backup();
      schedule(FLUSH_MS);
    },
    [backup, schedule],
  );

  const saveNote = useCallback(
    async (scope: string, body: string, isPublic: boolean, quiet = false, now = false): Promise<boolean | "held"> => {
      if (quiet && !now && slotWait()) {
        // Not a save time: show it everywhere on this device. The draft that NoteBox keeps is what gets sent later.
        setNotes((n) => {
          const next = { ...n };
          if (!body.trim()) delete next[scope];
          else next[scope] = { body, isPublic, updatedAt: new Date().toISOString(), held: true };
          return next;
        });
        return "held";
      }
      try {
        const d = await api("/api/notes", "POST", { scope, text: body, isPublic }, quiet && body.length < 50_000);
        const { [scope]: _, ...others } = account.current.notes;
        account.current.notes = body.trim() ? { ...others, [scope]: { body, isPublic, updatedAt: d.updatedAt ?? new Date().toISOString() } } : others;
        setNotes((n) => {
          const next = { ...n };
          if (!body.trim()) delete next[scope];
          else next[scope] = { body, isPublic, updatedAt: d.updatedAt ?? new Date().toISOString() };
          return next;
        });
        const dk = email.current && draftKey(email.current, scope);
        const draft = dk ? readJSON<Draft>(localStorage, dk) : null;
        if (dk && draft?.body === body && (!quiet || draft.isPublic === isPublic)) writeJSON(localStorage, dk, null);
        return true;
      } catch (e: any) {
        if (!quiet) toast(`Note not saved: ${e.message}`, "⚠️");
        return false;
      }
    },
    [toast],
  );
  saveNoteRef.current = saveNote;

  const isShared = useCallback((scope: string) => !!account.current.notes[scope]?.isPublic, []);

  const deleteNote = useCallback(async (scope: string) => {
    setNotes((n) => {
      const next = { ...n };
      delete next[scope];
      return next;
    });
    const who = email.current, stored = account.current.notes[scope];
    if (!who) return;
    // An empty draft means "delete it" and waits its turn like any other change. A shared tip goes at once.
    const key = draftKey(who, scope);
    writeJSON(localStorage, key, stored ? { body: "", isPublic: false, at: new Date().toISOString(), base: stored.updatedAt } : null);
    if (stored && (await saveNote(scope, "", false, true, stored.isPublic)) === true) writeJSON(localStorage, key, null);
  }, [saveNote]);

  const sendVote = useCallback(async (id: string) => {
    const who = email.current, v = who ? ownVotes(who)[id] : null;
    if (!who || !v) return true;
    const settle = (after: object | null) => {
      const all = ownVotes(who);
      if (all[id]?.at !== v.at) return; // changed their mind while it was being sent
      if (after) all[id] = { my: v.my, at: v.at, ...after }; else delete all[id];
      writeJSON(localStorage, votesKey(who), all);
    };
    try {
      const { cast } = (await api("/api/notes/vote", "POST", { id, value: v.my })) as { cast: number };
      settle({});
      account.current.community = { ...account.current.community, cast };
      setCommunity((c) => ({ ...c, cast: withVotes(account.current.community).cast }));
      return true;
    } catch (e) {
      const s = (e as ApiError).status;
      if (s !== 400 && s !== 404) return false; // still waiting
      settle(null); // the tip is gone
      return true;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  sendVoteRef.current = sendVote;

  const vote = useCallback((id: string, value: number, before: number) => {
    const who = email.current;
    if (!who) return;
    const all = ownVotes(who), old = all[id];
    all[id] = { my: value, at: Date.now(), waiting: true, was: old?.waiting ? old.was : before };
    writeJSON(localStorage, votesKey(who), all);
    setCommunity((c) => ({ ...c, cast: withVotes(account.current.community).cast }));
    if (!slotWait()) void sendVote(id);
  }, [sendVote]); // eslint-disable-line react-hooks/exhaustive-deps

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

  /** Wipes this account from the browser, for good: nothing gets written back while the page closes. */
  const forget = useCallback(() => { gone.current = true; if (email.current) clearPrivate(email.current); }, []);
  const saveNow = useCallback(() => sendWaiting(true), [sendWaiting]);
  const leave = useCallback(async () => {
    const who = email.current;
    if (leaving.current || !who) return;
    leaving.current = true;
    try {
      await sendWaiting(true);
      const left = drafts(who).length + pending.current.size + waitingVotes().length;
      if (left && !window.confirm("Some of your latest changes couldn't be saved. If you sign out now, they'll be lost. Sign out anyway?")) return;
      forget();
      await signOutAction();
      window.location.assign("/");
    } finally {
      leaving.current = false;
    }
  }, [sendWaiting, forget]);

  const value: Ctx = {
    status, signedIn, guest: status === "guest", loaded, error, online, every, user, progress, notes, xp, level,
    setProgress, clearProgress, saveNote, deleteNote, chooseName, saveNow, leave, forget, toast, community, vote, isShared,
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
