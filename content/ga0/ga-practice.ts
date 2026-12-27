import { fromTheGA } from "../ga-make";

/** Week 0: the ideas the GA adds. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(0, [
  ["CSS selectors", "css-selectors", "A shop page shows 30 products. Some have the class `new`, some have `veg`, and 6 have **both**. Which selector finds exactly those 6?",
    ["`.new.veg`"], ["`.new .veg`", "`.new, .veg`", "`.veg:not(.new)`"],
    "With no space between them, both classes must be on the same element. With a space, you'd be asking for a `veg` element **inside** a `new` one.", "css-selectors-sum"],
  ["Group and summarise", "group-summaries", "You run `SELECT city, VAR_SAMP(price) … GROUP BY city`. Two cities show **NULL**. What's the most likely reason?",
    ["Those cities have only one row each"], ["Every price in those cities is exactly the same", "Those cities don't exist", "Their prices are too large"],
    "You can't measure how spread out **one** value is, so sample variance has no answer. If the prices were all the same, the variance would be 0, not NULL.", "calculate-variance"],
  ["Networks", "networks", "You want to find as many people in a network as you can, but may look up only **5** of them. After the first lookup, what's the best general plan?",
    ["Look up people with many connections first"], ["Look up people in alphabetical order, so nobody is skipped", "Look up the same person again to be sure", "Look up people with one connection first"],
    "Well-connected people (hubs) show you the most new names per lookup.", "network-game-detective"],
  ["Images as numbers", "images-as-numbers", "Which of these are **true**? Pick all that apply.",
    ["A pixel can be stored as three numbers: red, green and blue", "PNG gives you back exactly the values you saved", "Weighted grey counts green the most"], ["JPEG is the safest choice when every pixel must match", "A plain average gives pure red and pure blue different greys"],
    "JPEG changes values slightly to save space. A plain average gives pure red and pure blue the **same** grey (85), which is why the weights exist.", "image-grayscale-rebuild"],
]);
