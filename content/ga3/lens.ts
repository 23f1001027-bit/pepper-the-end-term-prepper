import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA3 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "guess-number": L(
    "Limited attempts reward thinking before you check.",
    "Halving the range each guess instead of trying numbers at random.",
    "When each check costs time or money, a smart search strategy matters.",
    "A support team narrows a bug to one release by testing the middle version first.",
  ),
  "invoice-agent": L(
    "An agent's actions must be backed by evidence and safe to repeat.",
    "Not paying an invoice twice when the same request is retried.",
    "Agents that touch money need idempotency and an audit trail.",
    "An accounts-payable bot that holds a duplicate invoice instead of paying it again.",
  ),
  "mailroom-agent": L(
    "Doing something requires permission that actually covers that exact action.",
    "An approval for 'refund ₹500' does not cover 'refund ₹5,000'.",
    "Authority checks stop agents from overstepping what people actually agreed to.",
    "A claims bot that escalates when the approval doesn't match the requested payout.",
  ),
  "incident-agent": L(
    "Diagnose before you fix, using only the checks you need.",
    "Reading the logs that point to the cause before restarting anything.",
    "Careful diagnosis avoids fixes that hide the real problem.",
    "An on-call bot that finds a full disk instead of blindly rebooting the server.",
  ),
  "humans-only": L(
    "Some tasks are still easier for people than for AI.",
    "A drawing game where context and shared culture beat pattern-matching.",
    "Knowing where humans add value helps you decide what to automate.",
    "A company keeps humans on judgement calls and automates the routine sorting.",
  ),
  "face-3d": L(
    "Today's tools can turn one photo into a 3D model you can share.",
    "Generating a face mesh and hosting it as a viewable page.",
    "3D from images is now used in shopping, games and AR.",
    "An eyewear store lets customers try on frames on a 3D face.",
  ),
  "face-morph-video": L(
    "Smooth visual effects come from carefully matching points between images.",
    "Aligning eyes and mouth first so the morph doesn't look ghostly.",
    "The same techniques power both creative effects and deepfakes, which needs care.",
    "A film studio uses morphing for an ageing effect, with the actor's consent.",
  ),
  "face-morph-rank": L(
    "Judging 'how well would this work?' is a skill in its own right.",
    "Ranking face pairs by pose and lighting similarity before trying the morph.",
    "Predicting effort before doing the work saves time and cost.",
    "An editor picks which shots are worth effects work before spending the budget.",
  ),
};
