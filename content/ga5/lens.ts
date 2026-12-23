import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA5 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "rag-gauntlet": L(
    "A RAG system is judged as much on what it refuses as on what it answers.",
    "Saying 'not in my sources' instead of inventing an answer to an unanswerable question.",
    "Real users ask tricky, off-topic and malicious questions, often all at once.",
    "A company help bot that admits 'I don't know' rather than inventing a refund policy.",
  ),
  "embedding-agreement": L(
    "Different embedding models can rank the same documents differently.",
    "Measuring how much two models' top-5 results overlap.",
    "Changing the embedding model changes search results, so you test before switching.",
    "A search team checks result overlap before moving to a cheaper embedding model.",
  ),
  "ball-tracker": L(
    "Following one object through chaos needs careful step-by-step tracking.",
    "Keeping track of the ball's identity through each collision, frame by frame.",
    "Object tracking powers sports analytics, traffic monitoring and robotics.",
    "A cricket broadcaster tracks the ball's path for replays and decisions.",
  ),
  "safety-router": L(
    "An agent needs a gate that checks each action before it happens.",
    "Blocking a 'delete files' tool call that's outside the session's allowed scope.",
    "Guardrails around agents decide what they may do, not just what they may say.",
    "A company assistant can read the calendar but needs approval to send emails.",
  ),
  "poster-review": L(
    "A good data story is one you would actually want to share.",
    "Preferring the poster with one clear finding over the one with ten charts.",
    "Clarity decides whether an analysis changes anything.",
    "A clear one-page brief gets read by leadership; a crowded one gets skipped.",
  ),
};
