import { fromTheGA } from "../ga-make";

/** Week 1: the ideas the GA adds. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(1, [
  ["Encode, hash, sign", "encode-hash-sign", "A program writes a log and must show later that **nobody edited it by hand**, even someone who knows exactly how the program works. What should it add?",
    ["A signature made with a secret key"], ["The log in Base64", "A plain SHA-256 hash at the end of the log", "The date in every line"],
    "Anyone could edit the log and work out a fresh plain hash. Without the key, they can't make a matching signature.", "termlog"],
  ["Exploring an API", "explore-apis", "Your script adds up `amount` over the first reply from `/sales` and gets 125000. The real total is ₹3,100. Which mistakes could explain it? Pick all that apply.",
    ["The amounts are in paise", "There are more pages that it didn't read"], ["The reply was in JSON", "The script used HTTPS", "The amounts were added in the wrong order"],
    "125000 paise is only ₹1,250, so the unit was wrong **and** rows are missing. Adding in another order never changes a total.", "ledger-agent"],
  ["Scripting a page", "script-a-page", "A page has 60 “Follow” buttons. Clicking one you already follow **unfollows** it. Which script is safe to run twice?",
    ["Click every button that doesn't have the class `following`"], ["Click every button on the page", "Click only the first button", "Click every button on the page, wait a second, then click them all again"],
    "Skipping what's already done means a second run changes nothing. Clicking everything would undo your work.", "tangram"],
]);
