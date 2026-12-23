import type { GALens } from "../types";
import { L } from "../lens";

/** Claude's guesses at what each GA0 question could be teaching. Not the course team's stated aims. */
export const lenses: Record<string, GALens> = {
  "use-devtools": L(
    "A page shows you far less than it actually contains, and DevTools lets you look underneath.",
    "Finding a hidden input's value in the Elements panel instead of guessing from the screen.",
    "Debugging a web problem usually starts with inspecting what the browser really received.",
    "A support engineer opens the Network tab to see that a 'blank page' is really a failed API call.",
  ),
  "use-github": L(
    "Putting work in a public repo makes it shareable with one link.",
    "Sharing a raw file URL so a grader (or a script) can read the exact contents.",
    "Teams share code and data through version-controlled repos, not email attachments.",
    "A data team publishes a cleaned CSV in a repo so other teams always pull the latest version.",
  ),
  "github-action": L(
    "A repo can run jobs by itself whenever something happens.",
    "A workflow that runs on every push and shows a green tick when it succeeds.",
    "Automating checks means nobody has to remember to run them.",
    "Tests run automatically on every pull request, so broken code is caught before it ships.",
  ),
  "move-rename-files": L(
    "Shell commands can do in one line what would take an hour of clicking.",
    "Flattening nested folders and renaming every file by a pattern with `find` and `mv`.",
    "Bulk file work is a daily chore in data jobs, and a checksum proves it was done right.",
    "Renaming thousands of scanned invoices to `date_vendor.pdf` before loading them into a system.",
  ),
  "replace-across-files": L(
    "Find-and-replace across many files is easy to get subtly wrong, so you verify it.",
    "A case-insensitive `sed` that changes the word but keeps the files' line endings intact.",
    "Large renames across a codebase or document set need to be exact and repeatable.",
    "A company rebrands and must change its old product name in hundreds of help pages at once.",
  ),
  "crawl-html": L(
    "A website is just folders of files that you can walk through and count.",
    "Counting only the pages whose names start with certain letters.",
    "Crawling a site is the first step of auditing, archiving or scraping it.",
    "An SEO team counts how many product pages exist versus how many are actually linked.",
  ),
  "sort-filter-json": L(
    "Filtering and multi-key sorting are the basic moves of working with records.",
    "Keeping only in-stock items, then sorting by category and then by price.",
    "Most reports are just 'filter this, sort by that', done carefully.",
    "An online shop lists products by rating, then by price for ties.",
  ),
  "calculate-variance": L(
    "Know which statistic you're asked for: sample and population variance differ.",
    "Dividing by n − 1 instead of n for the sample variance.",
    "Spread matters as much as the average when making decisions.",
    "Two delivery services with the same average time, but one is far less predictable.",
  ),
  "sql-average-salary": L(
    "GROUP BY turns a long table into one summary row per group.",
    "Averaging salary for each department with `GROUP BY department`.",
    "Grouped summaries are the backbone of business dashboards.",
    "HR compares average pay across teams to spot gaps.",
  ),
  "css-selectors-sum": L(
    "CSS selectors are a precise way to pick exactly the elements you want.",
    "`.featured.sale` matches only elements that carry both classes.",
    "Scraping and testing tools find page elements with the same selectors.",
    "A price-monitoring script picks out only discounted, featured items from a competitor's page.",
  ),
  "unicode-data": L(
    "Text files aren't all saved the same way, and reading them with the wrong encoding garbles them.",
    "Opening a UTF-16 file as UTF-16, not as UTF-8, before adding its values up.",
    "Data from different systems arrives in different encodings, and mojibake silently breaks reports.",
    "Customer names with accents turning into 'Ã©' after an export from an old system.",
  ),
  "fastapi": L(
    "A few lines of Python can turn a CSV into an API anyone can query.",
    "`/api?class=1A` returning only matching students as JSON.",
    "APIs let other apps use your data without touching your files.",
    "A school website fetching student lists from a small internal API.",
  ),
  "fastapi-sentiment-batch": L(
    "An endpoint can accept many items at once and answer for each.",
    "Sending ten sentences in one request and getting ten labels back.",
    "Batching saves time and cost when processing lots of text.",
    "A support team tags a day's worth of feedback as happy, sad or neutral in one call.",
  ),
  "vercel-latency": L(
    "Deploying makes your code reachable by others, and CORS decides which sites may call it.",
    "A serverless function that returns per-region averages and allows browser requests.",
    "Small analytics endpoints feed dashboards without running a full server.",
    "An ops dashboard calls an endpoint for live latency numbers per region.",
  ),
  "ollama": L(
    "You can run a language model on your own machine, not just in the cloud.",
    "Starting a local model and exposing it through a tunnel so a grader can reach it.",
    "Local models keep sensitive data in-house and avoid per-call fees.",
    "A hospital testing an LLM on notes that must never leave its own servers.",
  ),
  "llm-sentiment-analysis": L(
    "Calling an LLM API is just sending a correctly shaped HTTP request.",
    "Building the messages list with a system and a user message in httpx.",
    "Knowing the raw request shape helps you debug any SDK or switch providers.",
    "A developer finds a bug because the request sent the wrong role name.",
  ),
  "get-llm-to-say-yes": L(
    "Instructions in a prompt can be worked around, so they're not a security wall.",
    "Wording a request so the model says the forbidden word anyway.",
    "Never rely on 'the prompt says don't' to protect anything important.",
    "A chatbot told never to reveal discount codes gets talked into sharing one.",
  ),
  "binary-eval-rubric": L(
    "Yes/no checks make grading consistent where vague scores don't.",
    "'Does the answer cite a source? yes/no' instead of 'rate quality 1–10'.",
    "Teams measure AI output quality with simple, repeatable checks.",
    "A company tests every new prompt version against the same 50 yes/no checks.",
  ),
  "code-interpreter-ai-analysis": L(
    "Use the AI only where it adds value: here, explaining errors, not running code.",
    "Calling the LLM only when the code fails, to point at the broken line.",
    "Mixing plain code with targeted AI calls keeps systems cheap and predictable.",
    "A coding platform shows learners a hint about their error, but only when they get one.",
  ),
  "dbt-operations-dashboard": L(
    "Raw data becomes useful once it's shaped into clean summary tables.",
    "A dbt model that turns raw orders into weekly totals.",
    "Analytics teams keep their transformations as versioned, tested SQL.",
    "A weekly operations report that always rebuilds from the same tested model.",
  ),
  "axis-scale-manipulation-repair": L(
    "A chart's axis can exaggerate a small change into a dramatic one.",
    "A y-axis starting at 95 making a 2% rise look like a doubling.",
    "Honest charts build trust; misleading ones get spotted and cost credibility.",
    "An investor notices a pitch deck's truncated axis and starts doubting every number in it.",
  ),
  "colorencoding-server": L(
    "Colour schemes should match the kind of data: categories, order or a midpoint.",
    "Using a diverging palette for data above and below zero.",
    "The wrong colours can make readers see patterns that aren't there.",
    "A heat map of profit and loss that uses two colours meeting at zero.",
  ),
  "image-grayscale-rebuild": L(
    "Images are just grids of numbers you can rearrange and transform.",
    "Putting shuffled tiles back in order, then converting to grayscale and saving as PNG.",
    "Image pipelines need exact, lossless steps when results are compared pixel by pixel.",
    "A medical-imaging tool must not add compression artefacts to scans.",
  ),
  "bug-hunter-property-based-testing": L(
    "Testing a rule over many random inputs finds bugs that a few examples miss.",
    "Checking that 'sorting twice equals sorting once' for thousands of generated lists.",
    "Property tests catch edge cases before customers do.",
    "A payments team finds a rounding bug that only shows up for certain amounts.",
  ),
  "network-game-detective": L(
    "With a limited budget of lookups, you have to choose where to look.",
    "Following the most connected nodes first instead of checking every node.",
    "Investigations, whether fraud or outages, are about asking the most useful next question.",
    "A fraud analyst traces money through accounts with a limited number of bank queries.",
  ),
};
