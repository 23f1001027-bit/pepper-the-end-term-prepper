import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "singing-review", title: "Rate the funnier performance", marks: 1, ask: ["Listen to pairs of classmates' recordings from the ROE and pick the funnier one in each pair."] },
  { id: "night-chart", title: "Let an agent do it while you sleep", marks: 1, ask: ["A task that opens only for short, unannounced windows at night. Set up an agent that can watch for it, make the chart, publish it and submit the link without you being awake."] },
  { id: "ten-second-ad", title: "Make a 10-second silent ad", marks: 1, ask: ["Build a small, self-playing HTML ad for a given fictional product, aimed at college students, using only the facts provided. Classmates compare ads for the same product."] },
  { id: "india-poster", title: "Find something surprising about India's districts", marks: 1, ask: ["Explore district-level census and air-pollution data, find a true and surprising pattern, and present it as a static poster with a one-line finding and a query that proves the numbers."] },
  { id: "animation-prompt", title: "One short prompt, one impressive animation", marks: 1, ask: ["Write a very short prompt that gets a coding agent, with limited tools and no internet, to build a self-contained HTML animation that impresses viewers in 10 seconds."] },
  { id: "card-review", title: "Judge classmates' ads, posters and animations", marks: 1, ask: ["Compare pairs of classmates' ads, posters and animations from this assignment and pick the one you prefer in each pair."] },
  { id: "word-ad", title: "Bonus: the word behind the best ads", marks: 0, ask: ["Suggest one or two describing words (a style, mood or technique) that predict which ads classmates preferred. Scored by how well the word's meaning lines up with the winners."] },
  { id: "word-poster", title: "Bonus: the word behind the best posters", marks: 0, ask: ["The same idea for the data posters: name the quality that the most-liked posters share."] },
  { id: "word-animation", title: "Bonus: the word behind the best animations", marks: 0, ask: ["The same idea for the animations: name the quality that the most-liked animations share."] },
];
