import type { Concept } from "../types";

/** Ideas the GA adds to Week 0. The GA has no official list of what it teaches, so this is Claude's reading of it. */
export const gaIdeas: Concept[] = [
  {
    id: "css-selectors", title: "CSS selectors: pointing at the right things", kicker: "find it on the page",
    color: "blue", visual: "css-picker", tier: "ga", added: true, minutes: 4,
    ga: ["ga0/css-selectors-sum", "ga0/crawl-html", "ga0/use-devtools"],
    simple: [
      "A web page is a tree of **elements**: headings, links, product cards. Many of them have labels called **classes**, such as `sale` or `featured`. A **CSS selector** is a short pattern that says which elements you mean.",
      "Three signs do most of the work. A dot means “has this class”: `.sale`. **No space** means “both at once”: `.featured.sale`. **A space** means “somewhere inside”: `.featured .sale`. That one space changes the whole question.",
      "Selectors aren't only for styling. The same pattern works in DevTools, in a script that adds up numbers on a page, and in a program that collects data from many pages.",
    ],
    remember: ["`.a.b` = one element with both classes. `.a .b` = a `b` inside an `a`.", "A comma means “or”. `:not()` leaves some out.", "Test a selector in DevTools before you build on it."],
    terms: [
      { term: "Class", def: "A label on an element. One element can have several." },
      { term: "Attribute", def: "Extra information written on an element, like `href` on a link or `data-price` on a card." },
      { term: "Crawling", def: "Letting a program follow links and visit many pages, collecting what it needs." },
    ],
    deeper: ["When you count things on a page, count the **matches** first. If you expected 12 products and got 13, the selector is probably catching a hidden or nested element too."],
    quiz: [{ id: "css-selectors-q1", q: "Which selector picks a single element that is both `new` and `cheap`?", options: ["`.new .cheap`", "`.new, .cheap`", "`.new.cheap`", "`.new:not(.cheap)`"], answer: 2, why: "No space between them means one element must have both classes." }],
  },
  {
    id: "group-summaries", title: "Group and summarise: one answer per pile", kicker: "many rows, few numbers",
    color: "green", visual: "group-by", tier: "ga", added: true, minutes: 4,
    ga: ["ga0/sql-average-salary", "ga0/calculate-variance", "ga0/sort-filter-json", "ga0/dbt-operations-dashboard"],
    simple: [
      "Raw data is a long list of rows. Questions are usually about **groups**: the average salary *per team*, the late orders *per city*. `GROUP BY` sorts rows into piles, then gives you **one row per pile**.",
      "What you ask about each pile is an **aggregate**: `COUNT`, `SUM`, `AVG`. Averages hide a lot, so people also ask how **spread out** the values are. That's **variance**: small when values sit close together, large when they're scattered.",
      "Variance comes in two versions. If your rows are **everyone**, divide by the count (_population_). If they're only a **sample** of a bigger group, divide by the count minus one. It's a small correction, because a sample usually looks a little tidier than the real world.",
    ],
    remember: ["`GROUP BY` turns each group into one row.", "Everyone → divide by n. A sample → divide by n − 1.", "One value has no sample variance, so you get `NULL`."],
    terms: [
      { term: "Aggregate", def: "A function that turns many values into one, like `AVG` or `COUNT`." },
      { term: "NULL", def: "The database's way of saying “no value”. It isn't zero." },
      { term: "Model (in dbt)", def: "A saved SQL query that builds one clean table from others, so everyone uses the same numbers." },
      { term: "Tie-breaker", def: "A second thing to sort by when the first is equal, such as age, then name." },
    ],
    deeper: ["`WHERE` removes **rows** before the piles are made. `HAVING` removes whole **piles** afterwards. “Teams with more than 5 people” needs `HAVING`, because you can't know a team's size until you've grouped it."],
    quiz: [{ id: "group-summaries-q1", q: "A table has 200 orders from 8 cities. How many rows does `SELECT city, SUM(amount) … GROUP BY city` give?", options: ["8", "200", "1", "1,600"], answer: 0, why: "One row per group, and there are 8 cities." }],
  },
  {
    id: "networks", title: "Networks: who is connected to whom", kicker: "dots and lines",
    color: "lilac", visual: "graph-walk", tier: "ga", added: true, minutes: 4,
    ga: ["ga0/network-game-detective"],
    simple: [
      "Friends, flights, websites that link to each other: all of these are **networks** (also called _graphs_). Each thing is a **node**, and each connection is an **edge**.",
      "A node's **degree** is how many edges it has. A node with far more than the rest is a **hub**: the airport where everyone changes planes, or the classmate who knows everybody.",
      "When you can only look up a few nodes, **where you look matters**. Hubs reveal a lot in one go. A node with a single connection tells you almost nothing new.",
    ],
    remember: ["Node = thing. Edge = connection. Degree = how many connections.", "Hubs reveal the most per lookup.", "Keep a list of who you've already seen, so you don't go in circles."],
    terms: [
      { term: "Path", def: "A route from one node to another along the edges." },
      { term: "Shortest path", def: "The route with the fewest steps: “friend of a friend” is two." },
      { term: "Bridge", def: "A node (or edge) that joins two groups. Remove it and they lose touch." },
    ],
    deeper: ["Being well connected isn't the only way to matter. Someone with just two friends, one in each group, can be the **only link** between them. That's measured by _betweenness_: how many shortest paths pass through you."],
    quiz: [{ id: "networks-q1", q: "Ravi is connected to Sam, Tara and Uma. What's Ravi's degree?", options: ["1", "4", "It depends on Sam", "3"], answer: 3, why: "Degree is simply the number of connections: three." }],
  },
  {
    id: "images-as-numbers", title: "Images are grids of numbers", kicker: "every pixel is a sum you can do",
    color: "orange", visual: "pixel-gray", tier: "ga", added: true, minutes: 4,
    ga: ["ga0/image-grayscale-rebuild", "ga0/colorencoding-server"],
    simple: [
      "Zoom into any picture and you find tiny squares: **pixels**. Each is three numbers from 0 to 255, for red, green and blue. `255, 0, 0` is pure red, and `0, 0, 0` is black.",
      "So editing a picture is **arithmetic**. To make it grey, replace the three numbers with one. A plain average works, but looks wrong: our eyes find green much brighter than blue. A common recipe is `0.299 R + 0.587 G + 0.114 B`.",
      "How you **save** it matters too. PNG keeps every number exactly. JPEG changes them slightly to make the file smaller. Fine for a holiday photo, wrong when someone will check the pixels.",
    ],
    remember: ["A pixel is three numbers: red, green, blue.", "Eyes notice green most, so weighted grey looks right.", "PNG is exact. JPEG is small and slightly off."],
    terms: [
      { term: "Hex colour", def: "The same three numbers in base 16: `#ff0000` is red." },
      { term: "Lossless", def: "Saved so that every original value comes back." },
      { term: "Lossy", def: "Saved by throwing a little detail away to make the file smaller." },
      { term: "Encoding (in a chart)", def: "Which data drives which visual: length for amount, colour for category." },
    ],
    deeper: ["If a rebuilt picture has to match exactly, small things count: the order of the tiles, whether you round or cut off decimals, and the file format. “Looks the same” and “is the same” are different tests."],
    quiz: [{ id: "images-as-numbers-q1", q: "Your picture is checked pixel by pixel. How should you save it?", options: ["As a JPEG at 90% quality", "As a PNG", "As a screenshot in a chat app", "In any format, they're all the same"], answer: 1, why: "PNG is lossless, so every value stays exactly as it was." }],
  },
];
