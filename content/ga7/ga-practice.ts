import { fromTheGA } from "../ga-make";

/** Week 7: the ideas the GA adds. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(7, [
  ["Checks in the page", "client-side-checks", "A shop's page won't let you type a discount above 10%, and the server accepts **whatever the page sends**. What's the risk?",
    ["Anyone can change the request and give themselves 90% off"], ["None, because the page checks it", "Only people with the source code on GitHub can cheat", "The page will load more slowly"],
    "The page runs on the visitor's computer, so they can change anything it does. The server must check the discount again."],
  ["Small homes", "small-homes", "Which project needs somewhere that **runs code**, not just a static host? Pick all that apply.",
    ["A page that shows visitors a reply made by a Python model", "An address that receives a message and returns JSON"], ["A photo gallery made of HTML and images", "A CV in one HTML file", "A set of lecture notes saved as web pages"],
    "Code has to run for each visitor in those two. The others only hand out files that never change."],
]);
