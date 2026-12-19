import type { GAQuestion } from "../types";

/**
 * GA questions, summarised in our own words: just what each task was about.
 * The official GA page has the real question. Each student writes their own takeaways in the notes box.
 */
export const gaQuestions: GAQuestion[] = [
  { id: "face-review", title: "Judge classmates' face work", marks: 1, ask: ["Compare pairs of classmates' 3D faces, morph videos and face pairs from the previous assignment, and pick the better one."] },
  { id: "food-court", title: "Run a restaurant in a shared food court", marks: 10, ask: ["A live multiplayer game: each month, choose a discount for your restaurant, balancing your own profit against the whole food court's."] },
  { id: "time-use-poster", title: "Make a data poster as a team", marks: 10, ask: ["In a live team session, explore India's Time Use Survey data and agree on one chart that tells a clear story."] },
  { id: "roe-ideas", title: "Pitch an ROE question", marks: 0, ask: ["Suggest ideas for a timed exam question that rewards real human contribution over simply running an AI agent."] },
];
