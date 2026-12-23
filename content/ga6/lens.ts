import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA6 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "singing-review": L(
    "Some qualities, like 'funny', can only be judged by people, and lots of pairwise votes make that judgement fair.",
    "Choosing between two clips is easier and more consistent than scoring one clip out of 10.",
    "Comparing two options side by side is a common way to rank things no metric can capture.",
    "A streaming service shows people two thumbnails and keeps the one that gets more clicks.",
  ),
  "night-chart": L(
    "Delegation only works if the agent can run alone: the right access, a clear brief and a way to finish.",
    "An agent that can browse, publish to GitHub and submit, set up before you go to bed.",
    "Real agents are valuable exactly when nobody is watching, so they must be trusted to act and checked afterwards.",
    "An overnight agent that watches for a supplier's price file and updates the dashboard by morning.",
  ),
  "ten-second-ad": L(
    "With tight limits (10 seconds, no sound, given facts only), every choice has to earn its place.",
    "Leading with the one benefit students care about instead of listing every feature.",
    "Marketing must persuade quickly and stay honest: no invented features or offers.",
    "A brand cutting a 30-second TV spot into a 6-second silent social-media version.",
  ),
  "india-poster": L(
    "A finding is only worth sharing if it's true, interesting and backed by a query anyone can rerun.",
    "One surprising pollution trend, one clear chart and the SQL that proves the numbers.",
    "Data storytelling means one checkable insight that changes how someone thinks.",
    "A policy team sharing one district-level chart, with the method attached so others can verify it.",
  ),
  "animation-prompt": L(
    "A short, precise brief can get a lot out of an agent, even with very limited tools.",
    "Describing the scene, motion and timing clearly in under 1 KB of text.",
    "Writing a tight spec for an automated worker is a skill in its own right.",
    "A team writes one clear prompt template that produces on-brand social graphics every week.",
  ),
  "card-review": L(
    "Reviewing others' work trains your eye for what makes something good.",
    "Noticing why one poster grabs you while the other one doesn't.",
    "When there's no right answer, many honest human comparisons create a fair ranking.",
    "A company crowd-ranks its internal design concepts before choosing one to build.",
  ),
  "word-ad": L(
    "Patterns in what people like can be described in words, and then tested against data.",
    "Guessing that 'bold' describes the winning ads, then checking how well that word tracks the votes.",
    "Turning fuzzy taste into a testable idea helps creative teams learn from results.",
    "A marketing team learns that 'warm' visuals beat 'clean' ones for its audience.",
  ),
  "word-poster": L(
    "What makes a data poster win is often one describable quality.",
    "Noticing that the most-liked posters were 'simple' rather than 'detailed'.",
    "Learning what your audience rewards helps you design the next report better.",
    "An analytics team notices short, single-chart reports get read the most.",
  ),
  "word-animation": L(
    "Naming what impresses people sharpens your own creative judgement.",
    "Guessing that 'smooth' or 'colourful' animations won more often.",
    "Teams study winning designs to find repeatable patterns.",
    "A games studio learns its players prefer 'playful' trailers over 'epic' ones.",
  ),
};
