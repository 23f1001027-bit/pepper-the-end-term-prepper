import { fromTheGA } from "../ga-make";

/** Week 4: the ideas the GA and projects add. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(4, [
  ["Pairwise judging", "pairwise-judging", "Forty songs are scored out of 10, but every judge hears only five of them. Some judges never give more than 6. What's a **fairer** way to rank the songs?",
    ["Ask judges to compare songs two at a time, and rank by who beats whom"], ["Average all the scores as they are, because the differences even out", "Keep only the highest score of each song", "Remove every score under 6"],
    "“Which one is better?” doesn't depend on how generous a judge is. Averages would reward the songs that got the kind judges.", "face-review"],
  ["The shared pot", "shared-pot", "You and three friends share a project. The payoff is **shared equally**, so each of you is tempted to do less. What usually helps **most**?",
    ["Agree in advance who does what, and make each person's part visible"], ["Do less yourself, before the others do", "Keep it secret when somebody does nothing", "Wait for the results, then decide together how the marks should be split"],
    "A clear agreement and visible contributions take away the reward for free riding. Doing less first only starts the slide.", "food-court"],
  ["One chart, one story", "one-story", "Your poster has four charts, six colours and the title “Commute data”. People say it's “interesting”, but nobody can repeat the point. What should you do? Pick all that apply.",
    ["Choose one finding and put it in the title", "Use one strong colour for what matters and quiet ones for the rest"], ["Add a fifth chart with more detail", "Start the bars at a higher number to make the gap look bigger", "Make the title shorter: “Data”"],
    "One finding, stated plainly and easy to see. Cutting the axis would make it dramatic **and** misleading.", "time-use-poster"],
]);
