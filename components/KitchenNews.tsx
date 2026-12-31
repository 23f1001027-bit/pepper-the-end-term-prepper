"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { archived } from "@/lib/dates";
import { K, type ProgressMap } from "@/lib/progress";
import { usePepper } from "./PepperProvider";

/** Never on top of a paper, or on the pages it's about. */
const quiet = (path: string) => path === "/signin" || path.startsWith("/admin") || path.startsWith("/prompt-kitchen") || path.startsWith("/end-term/") || /^\/w\/[^/]+\/practice/.test(path);
/** Only for people who took the tour before the Prompt Kitchen was in it. */
export const newsDue = (progress: ProgressMap, path: string) => !archived && !!progress[K.tour] && !progress[K.kitchenNews] && !quiet(path);

/** Tells students who already had an account about the Prompt Kitchen, once. Being seen is saved to the account, so other devices stay quiet. */
export function KitchenNews() {
  const { signedIn, loaded, user, progress, setProgress } = usePepper();
  const path = usePathname();
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const due = signedIn && loaded && !!user?.name && newsDue(progress, path);
  const found = signedIn && loaded && !archived && !!progress[K.tour] && !progress[K.kitchenNews] && path === "/prompt-kitchen";

  useEffect(() => { if (!due || box.current?.open) return;
    box.current?.showModal();
    box.current?.querySelector<HTMLElement>(".btn")?.focus();
  }, [due]);
  // They got there by themselves.
  useEffect(() => { if (found) setProgress(K.kitchenNews, { done: true }); }, [found, setProgress]);

  if (!due) return null;
  const seen = () => setProgress(K.kitchenNews, { done: true });
  return (
    <dialog ref={box} className="modal name-modal news-modal" aria-labelledby="news-t" onClose={seen}>
      <span className="tag pink">New on Pepper</span>
      <h2 id="news-t" className="display">The Prompt Kitchen is open</h2>
      <p>The last end term also had subjective questions, so there’s now a place to practise them.</p>
      <ul>
        <li><strong>Seven short lessons</strong> on writing prompts and short answers.</li>
        <li><strong>Three mini papers</strong> with feedback on what you write.</li>
        <li><strong>A written part</strong> in all four end-term practice papers.</li>
      </ul>
      <p className="muted">Your notes, progress and scores haven’t changed. Marks on written answers are only a rough guide.</p>
      <div className="row name-row">
        <button type="button" className="linklike" onClick={() => box.current?.close()}>Maybe later</button>
        <button type="button" className="btn yellow" onClick={() => { box.current?.close(); router.push("/prompt-kitchen"); }}>Take a look →</button>
      </div>
    </dialog>
  );
}
