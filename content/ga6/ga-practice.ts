import { fromTheGA } from "../ga-make";

/** Week 6: the ideas the GA, projects and ROE add. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(6, [
  ["While you sleep", "night-watch", "A form opens at an unknown time tonight for **15 minutes**. Your agent has to fill it in. Which parts of the plan help? Pick all that apply.",
    ["Check every 10 minutes", "Run it on a machine that won't go to sleep", "Sign in and do a full practice run before bed"], ["Check once an hour to save power", "Tell it to ask you if it's unsure about anything"],
    "10 is less than 15, so it can't miss the opening. Nobody will be awake to answer questions, so decide those before you go.", "night-chart"],
  ["Small numbers", "small-numbers", "“Ward 7 has the **highest** dengue rate in the city!” Ward 7 has 40 people, and 2 of them were ill. What should you do before you make the poster?",
    ["Compare only wards with enough people, and see whether Ward 7 still stands out over a longer time"], ["Print it, because 2 out of 40 really is 5% and nobody can say that the numbers are wrong", "Write “5%” and leave out the 40", "Swap it for the ward with the lowest rate"],
    "With 40 people, one case fewer halves the rate. The ward with the lowest rate is probably tiny too.", "india-poster"],
  ["One message", "tight-brief", "You have five seconds, no sound, and an audience of tired commuters. Which idea works best for a new lunchbox?",
    ["A steaming lunch at 2 pm, with the words “Still hot after 6 hours”"], ["A friendly voice that lists all twelve features, one after another", "The words “Redefining lunch for a new generation”", "A long quote from the founder"],
    "One concrete benefit that people can see and read in seconds. The voice wouldn't even be heard.", "ten-second-ad"],
  ["Counting time", "overlapping-time", "Zoya's stays in a call were 0–30 (phone), 20–50 (laptop) and 55–58 (phone). Stays under 5 minutes don't count. How long was she there?",
    ["50 minutes"], ["60 minutes", "63 minutes", "53 minutes"],
    "0–30 and 20–50 join into 0–50. The last stay is only 3 minutes long, so it's dropped."],
  ["Which first?", "time-boxing", "You have 20 minutes. P: 12 marks in 20 min. Q: 7 marks in 8 min. R: 6 marks in 7 min. S: 3 marks in 5 min. Which choice earns the most?",
    ["Q, R and S"], ["P", "Q and R, then stop", "P and as much of Q as you can"],
    "Q + R + S take exactly 20 minutes and earn 16 marks. P has the most marks of any one task, but uses up all your time for 12."],
]);
