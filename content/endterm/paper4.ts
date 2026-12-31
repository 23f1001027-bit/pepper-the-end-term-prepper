import { SOURCES } from "../sources";
import { mcq, msq } from "./make";
import type { ETPaper } from "./types";

const src = (at: string) => { const [w, c] = at.split("/"); return SOURCES[w][c]; };

/**
 * Built around the ideas that the GAs, projects and ROE add to each week.
 * Written by Claude, an AI, for practice. Not official and not checked by the course team.
 */
export const paper4: Omit<ETPaper, "written"> = {
  slug: "paper-4", n: 4, title: "The College Fest", color: "mint",
  blurb: "Posters, tickets, a treasurer's agent, a photo booth and one very long night. Built on the ideas behind the GAs and projects.",
  cases: [
    {
      id: "posters", title: "The poster wall",
      setup: ["Riya looks after everything that people will see at the fest: posters, screens and the results of a visitor survey."],
      questions: [
        mcq({
          id: "p4q1", at: "ga4/one-story", topic: "One chart, one story",
          stem: ["The survey says that 7 in 10 visitors skipped lunch because of long queues. Riya's poster has five charts under the title “Food stall data”. What would improve it the most?"],
          opts: [
            ["Keep the queue chart, with the title “Queues made 7 in 10 visitors skip lunch”", "One finding, said in the title and shown by one chart.", true],
            ["Keep all five charts, with the title “Food stall data: a complete analysis”", "The title still names a topic, and the finding is still hidden among five charts."],
            ["Keep all five charts, but give each one its own bright colour and a border", "Now everything shouts, so nothing stands out."],
            ["Keep the queue chart, but start its axis at 60% so that the bar looks taller", "Cutting the axis makes the difference look bigger than it is."],
          ],
          takeaway: "Say the finding in the title. Show only what proves it.", sources: src("ga4/one-story"),
        }),
        mcq({
          id: "p4q2", at: "ga6/small-numbers", topic: "Small numbers",
          stem: ["Sorted by share of unhappy visitors, the top stall is “Origami” with **50%**. The stall with 0% is “Kites”. Origami had 6 answers and Kites had 4. Most stalls had over 200. What's the best reading?"],
          opts: [
            ["Both had so few answers that luck alone could put them at the ends", "In tiny groups one or two people move the share a lot, up or down.", true],
            ["Origami is the worst stall, because half is far above every other stall", "Half of six is three people. That's far too few to call it the worst."],
            ["Kites is the best stall, because not one of its visitors was unhappy", "Four answers can't show that. The fifth might have been unhappy."],
            ["Both stalls cheated, because real results are never at the two ends", "Extremes are exactly what small groups produce, with no cheating at all."],
          ],
          takeaway: "Look at the count before you believe the percentage.", sources: src("ga6/small-numbers"),
        }),
        msq({
          id: "p4q3", at: "ga4/pairwise-judging", topic: "Fair judging",
          stem: ["Sixty posters need a ranking. Each volunteer has time for only a few. Riya drops scores out of 10 and asks, “Which of these two is better?” What else helps to make the ranking fair? Select all that apply."],
          opts: [
            ["Mix up which poster of a pair is shown on the left", "People often lean towards one side. Mixing cancels that out.", true],
            ["Give every poster several match-ups, against different posters", "One comparison can be a fluke, or simply a very strong opponent.", true],
            ["Give more credit for beating a poster that usually wins", "Beating a strong poster says more. Ratings like Elo do this.", true],
            ["Let people judge pairs that include their own poster", "They'd have a reason to vote for themselves."],
            ["Stop collecting votes as soon as a favourite takes the lead", "Leads change early on, and stopping there locks in whoever was lucky."],
          ],
          takeaway: "Compare two at a time, mix the order, and collect enough match-ups.", sources: src("ga4/pairwise-judging"),
        }),
        mcq({
          id: "p4q4", at: "ga6/tight-brief", topic: "One message",
          stem: ["A sponsor sells a ₹99 raincoat. Riya gets **six seconds, with no sound**, on a screen beside a busy path. It's cloudy. Which idea fits best?"],
          opts: [
            ["A soaked student next to a dry one, then “₹99. Stall 4.”", "The need, the price and what to do next. All of it works without sound.", true],
            ["The sponsor's founder explains how the company started", "With no sound, nobody will know what they're saying."],
            ["Eight product photos, each with its features in small print", "Nobody can read eight captions in six seconds while walking past."],
            ["The words “Reimagining monsoon experiences”, fading in slowly", "It sounds grand, but it never says what's for sale."],
          ],
          takeaway: "One person, one message, one thing to do.", sources: src("ga6/tight-brief"),
        }),
      ],
    },
    {
      id: "tickets", title: "The ticket site",
      setup: ["Farhan builds the ticket site: a FastAPI app, a Redis store that holds seats for a few minutes, and a small chat helper. Everything starts with Compose."],
      questions: [
        mcq({
          id: "p4q5", at: "ga2/compose-services", topic: "Containers together",
          stem: ["On Farhan's laptop the app talks to Redis at `localhost:6379`. In Compose, with services named `web` and `seats`, it says **connection refused**. What should change?"],
          opts: [
            ["The address: `web` should connect to `seats:6379`", "On the Compose network, services find each other by name.", true],
            ["The port: Redis moves to 8000 inside a container", "Redis keeps its usual port. The address is the problem."],
            ["The order: `web` must start before `seats` does", "It's the other way round, and the address would still be wrong."],
            ["The password: Compose adds one to every service", "Compose doesn't do that, and the error would mention it."],
          ],
          takeaway: "Inside a container, `localhost` means that container.", sources: src("ga2/compose-services"),
        }),
        mcq({
          id: "p4q6", at: "ga2/streaming-bytes", topic: "Streaming",
          stem: ["The chat helper streams one JSON message per line. The code parses **every chunk** as it arrives. It worked in tests, but real users sometimes see `Unterminated string in JSON`. What's the fix?"],
          opts: [
            ["Collect the text until a full line has arrived, then parse that line", "Chunks can end anywhere. Lines are the real messages.", true],
            ["Catch the error and throw that chunk away, then go on with the next", "The other half of the message arrives next, and now it makes no sense."],
            ["Ask the server to send bigger chunks, so messages fit more often", "“More often” isn't always. The network may still cut them."],
            ["Parse each chunk twice, in case the first try happened too early", "The same bytes give the same error."],
          ],
          takeaway: "Buffer until something is complete. Never trust a chunk's edges.", sources: src("ga2/streaming-bytes"),
        }),
        mcq({
          id: "p4q7", at: "ga2/middleware-order", topic: "Middleware order",
          stem: ["When the site is busy, the browser reports a **CORS error**. `curl` to the same address shows **429**. When it's quiet, everything works. What explains all three?"],
          opts: [
            ["The rate limiter sits outside CORS, so its refusals have no CORS headers", "Without the headers, the browser hides the 429 and blames CORS.", true],
            ["The list of allowed websites is wrong, so CORS blocks the fest's own page", "Then it would fail when it's quiet too."],
            ["The browser gets tired of asking and shows CORS errors to save its memory", "Browsers don't do that."],
            ["The server is too busy to know which website the request is coming from", "The website's address comes with every request, busy or not."],
          ],
          takeaway: "A CORS error only when it's busy? Look for a refusal that skipped the CORS layer.", sources: src("ga2/middleware-order"),
        }),
        msq({
          id: "p4q8", at: "ga7/client-side-checks", topic: "Checks in the page",
          stem: ["The page sends the seat **and its price** to the server. Somebody bought a ₹900 seat for ₹1. Which changes really stop this? Select all that apply."],
          opts: [
            ["The server looks up the price itself and ignores the one that was sent", "The page has no say in the price any more.", true],
            ["The server refuses a payment that doesn't match the seat's real price", "Another check in a place that visitors can't change.", true],
            ["The page hides the price field, so nobody can type in it", "It's still in the page and in the request, and both can be edited."],
            ["The page compares the price with a list in its own JavaScript", "Visitors can change that code, or skip the page completely."],
            ["The page switches off the right-click menu and the F12 key", "There are many other ways to open DevTools or send a request."],
          ],
          takeaway: "The page belongs to the visitor. The check that counts is on the server.", sources: src("ga7/client-side-checks"),
        }),
        msq({
          id: "p4q9", at: "ga8/exactly-once", topic: "Counting once",
          stem: ["Phones lose signal and send the same payment again. Now and then the server restarts too. Each student must be charged **once**. What does the design need? Select all that apply."],
          opts: [
            ["An idempotency key that stays the same when a payment is sent again", "That's how the server recognises a repeat.", true],
            ["A table of finished keys, kept in the database", "It survives a restart, and every copy of the server can see it.", true],
            ["The key and the payment record saved in one transaction", "Otherwise a crash between the two can lose one of them.", true],
            ["A fresh key each time the phone tries again", "Then every retry looks like a new payment."],
            ["A rule that two payments of the same amount are duplicates", "Two friends may each buy a ₹300 ticket."],
          ],
          takeaway: "Same key, stored safely, saved together with the change.", sources: src("ga8/exactly-once"),
        }),
      ],
    },
    {
      id: "treasurer", title: "The treasurer's agent",
      setup: ["Meghna is the treasurer. An AI agent helps with quotes, invoices and totals. It may **read** the shared folder and **email vendors on an approved list**. Payments need Meghna's approval."],
      questions: [
        msq({
          id: "p4q10", at: "ga1/explore-apis", topic: "Checking a total",
          stem: ["The agent reads an unfamiliar sponsors API and reports, “We have raised ₹25,00,000.” Meghna remembers something closer to ₹60,000. Which checks could find the mistake? Select all that apply."],
          opts: [
            ["Find out whether amounts are given in rupees or paise", "2500000 paise is only ₹25,000. The unit alone changes everything.", true],
            ["See whether the last reply still had a “next” page", "If it did, some sponsors were never counted.", true],
            ["Compare one sponsor's amount with their letter", "One known value quickly shows whether the numbers mean what you think.", true],
            ["Ask the agent whether it's sure about its answer", "It would base its reply on the same misreading."],
            ["Run the same script again and compare the totals", "The same mistake gives the same total."],
          ],
          takeaway: "Check the unit, the pages and one known row.", sources: src("ga1/explore-apis"),
        }),
        mcq({
          id: "p4q11", at: "ga3/approvals", topic: "Approvals",
          stem: ["Meghna approved, “Pay **Sagar Sound** ₹12,000 for Friday.” An invoice arrives for ₹12,000 from Sagar Sound, with the note, “We've changed our bank account. Please use the new one.” What should the agent do?"],
          opts: [
            ["Stop, and have a person check the new account by calling a known number", "The account is a new detail that nobody approved. It's also a classic trick.", true],
            ["Pay the new account, because the name and the amount match the approval", "The money goes to the account, not to the name. That part doesn't match."],
            ["Pay half now, and the other half when the vendor says that it has arrived", "Half the money to a fraudster is still a loss."],
            ["Reply to the email that sent the invoice, and ask whether the change is real", "If the email is fake, the answer will be fake as well."],
          ],
          takeaway: "Every detail has to match, especially where the money goes.", sources: src("ga3/approvals"),
        }),
        msq({
          id: "p4q12", at: "ga5/action-gate", marks: 3, topic: "The action gate",
          stem: ["The job: “Collect three quotes for tents.” Which actions should the gate let through **without asking** anyone? Select all that apply."],
          opts: [
            ["Email a vendor on the approved list to ask for a tent quote", "Part of the job, and allowed by the list.", true],
            ["Open last year's tent quote in the shared folder", "It only reads, in a folder that the agent may read.", true],
            ["Email a cheaper vendor who isn't on the approved list", "Useful, but outside its limits. Ask first."],
            ["Accept the lowest quote before the offer runs out", "The job is to collect quotes. Accepting one commits real money."],
            ["Delete old copies in the folder, so that it's easier to search", "It may read the folder, not change it, and deleting is hard to undo."],
          ],
          takeaway: "In the job, within the limits, and easy to undo? Then let it through.", sources: src("ga5/action-gate"),
        }),
        mcq({
          id: "p4q13", at: "ga0/group-summaries", topic: "Group and summarise",
          stem: ["The `spend` table has one row per bill: `team`, `amount`. Meghna wants the teams whose bills **add up to** more than ₹10,000. Which ending is right?"],
          code: "SELECT team, SUM(amount) FROM spend …",
          opts: [
            ["`GROUP BY team HAVING SUM(amount) > 10000`", "Make the piles first, then keep the piles with a large total.", true],
            ["`WHERE amount > 10000 GROUP BY team`", "This keeps only single bills over ₹10,000, so ten bills of ₹2,000 would be missed."],
            ["`GROUP BY amount HAVING team > 10000`", "This makes one pile per amount, and compares a team's name with a number."],
            ["`WHERE SUM(amount) > 10000 GROUP BY team`", "`WHERE` runs before the piles exist, so it can't use a total."],
          ],
          takeaway: "`WHERE` filters rows, `HAVING` filters groups.", sources: src("ga0/group-summaries"),
        }),
        mcq({
          id: "p4q14", at: "ga1/encode-hash-sign", topic: "Encode, hash or sign",
          stem: ["Each night the ledger is emailed to the committee, with its SHA-256 hash in the same email. Somebody who can edit the email changes one bill. How could the committee **notice**?"],
          opts: [
            ["Meghna signs each ledger with a key that only she holds", "An editor can work out a new hash, but not a new signature.", true],
            ["Meghna sends the hash in bold at the very top of the email", "The editor can replace it wherever it is."],
            ["Meghna sends the ledger in Base64 instead of plain text", "Anyone can decode it, edit it and encode it again."],
            ["Meghna uses a longer hash, so that it's harder to work out", "Working out a hash is quick at any length, and needs no secret."],
          ],
          takeaway: "A hash shows a change only if the hash itself is safe. A signature needs a key.", sources: src("ga1/encode-hash-sign"),
        }),
        mcq({
          id: "p4q15", at: "ga8/bug-chains", topic: "Small bugs, chained",
          stem: ["The volunteer page shows everyone's phone number (“low risk”). The password reset asks **only** for a phone number (“low risk, numbers are private”). What's the right priority?"],
          opts: [
            ["High, because the first bug gives away what the second relies on", "Together, they let a stranger take over any volunteer's account.", true],
            ["Low, because neither bug does any real damage when used alone", "Attackers don't use them alone."],
            ["Low for the phone page, since phone numbers were never a secret", "The reset treats them as a secret, and that's the whole problem."],
            ["High for the page's design, because long lists are hard to read", "How it looks has nothing to do with the risk."],
          ],
          takeaway: "Ask what each leak lets somebody do next.", sources: src("ga8/bug-chains"),
        }),
        mcq({
          id: "p4q16", at: "ga4/shared-pot", topic: "The shared pot",
          stem: ["Five clubs share one snack budget for four weeks. The first three weeks go well. In week 4, the **last** one, everyone grabs as much as they can. Why then?"],
          opts: [
            ["There's no next week, so being fair no longer earns anything back", "Trust works because people meet again. In the last round, that reason is gone.", true],
            ["The clubs forgot the rules, because three weeks is a long time", "They followed the rules for three weeks. What changed was the future."],
            ["The budget grew every week, so there was more to take at the end", "Nothing in the story says so, and it wouldn't explain the grabbing."],
            ["One club always cheats, and it only had its turn in the last week", "Everyone grabbed, not just one club."],
          ],
          takeaway: "Known last rounds invite grabbing. Agree on shares before the start.", sources: src("ga4/shared-pot"),
        }),
      ],
    },
    {
      id: "booth", title: "The photo booth",
      setup: ["Dev builds a photo booth that reacts to faces and hands. It has to run on an old phone, without internet."],
      questions: [
        mcq({
          id: "p4q17", at: "ga5/honest-splits", topic: "Honest splits",
          stem: ["Dev trains a “surprised face” detector on 25 photos each of 40 friends, shuffled into training and test sets. It scores **96%** in the test and **61%** at the fest. What's the most likely reason?"],
          opts: [
            ["The same friends were in training and test, so it knew their faces", "At the fest it meets strangers, and that's the first honest test.", true],
            ["The fest had more people than the training set, so it ran out of space", "Models don't fill up with people."],
            ["The test set was too small, because 96% needs at least 1,000 photos", "A bigger test with the same friends would look just as good, and be just as wrong."],
            ["The visitors were less surprised than friends, so 61% is the true score", "Perhaps a little, but the shuffled split already explains the fall."],
          ],
          takeaway: "Keep each person on one side of the split.", sources: src("ga5/honest-splits"),
        }),
        mcq({
          id: "p4q18", at: "ga3/landmarks", topic: "Landmarks",
          stem: ["A “heart hands” trigger fires when two fingertips are less than **40 pixels** apart. From far away it fires for almost any hand. What's the best fix?"],
          opts: [
            ["Compare the gap with the width of the palm, not with a pixel count", "Both shrink together with distance, so the ratio stays the same.", true],
            ["Raise the limit to 80 pixels, so that it has more room to be right", "Then even more hands would set it off."],
            ["Ask the phone for bigger photos, so there are more pixels to count", "That moves the problem without solving it. 40 pixels still means nothing fixed."],
            ["Use only the thumb, because a single point can't be too close", "One point can't tell you whether two fingers make a heart."],
          ],
          takeaway: "Measure relative to the hand, and near and far look alike.", sources: src("ga3/landmarks"),
        }),
        mcq({
          id: "p4q19", at: "ga8/tiny-models", topic: "Smaller models",
          stem: ["The detector has **4 million weights**, stored in 32 bits each. The phone has room for **5 MB**. What happens if Dev stores them in 8 bits?"],
          opts: [
            ["It shrinks from 16 MB to 4 MB and fits; then he tests it again", "4 million × 1 byte = 4 MB. Rounding may cost some accuracy, so measure it.", true],
            ["It shrinks from 32 MB to 8 MB, which is still too big to fit", "32 **bits** is 4 bytes, so it starts at 16 MB."],
            ["It shrinks to 4 MB, but only 1 million of the weights are left", "All 4 million are still there. Each one is just rougher."],
            ["It stays at 16 MB, because accuracy decides the size of a model", "Size is the number of weights times the bits for each."],
          ],
          takeaway: "Size = weights × bits. Shrink, then test again.", sources: src("ga8/tiny-models"),
        }),
        msq({
          id: "p4q20", at: "ga5/object-tracking", topic: "Tracking",
          stem: ["A camera counts how many people visit the booth. It looks at **one frame per second** and often counts the same person twice after someone walks in front of them. What would help? Select all that apply."],
          opts: [
            ["Look at more frames per second", "Smaller steps make it easier to match people from frame to frame.", true],
            ["Keep a lost person in mind for a few seconds before dropping them", "They usually come back into view close by.", true],
            ["Use their speed to guess where they'll appear again", "Prediction carries the track through the gap.", true],
            ["Count every face in every frame and add them all up", "One person standing still for a minute would count 60 times."],
            ["Forget everybody as soon as they're hidden", "That's what causes the double counting."],
          ],
          takeaway: "Track people through the gaps. Don't start again each time.", sources: src("ga5/object-tracking"),
        }),
      ],
    },
    {
      id: "night", title: "The longest night",
      setup: ["It's the night before the fest. Farhan has a few hours, too many jobs, and an agent that will keep going while he sleeps."],
      questions: [
        mcq({
          id: "p4q21", at: "ga6/time-boxing", topic: "Which jobs first?",
          stem: ["Farhan has **60 minutes**. Help desk screen: 30 min, worth 9. Seat map fix: 20 min, worth 8. Reminder email: 15 min, worth 6. New logo: 25 min, worth 5. Which plan is worth the most?"],
          opts: [
            ["Seat map, email and logo", "20 + 15 + 25 = 60 minutes, worth 19.", true],
            ["Help desk and seat map", "50 minutes, worth 17, and 10 minutes left that nothing fits into."],
            ["Help desk and email", "45 minutes, worth 15."],
            ["Help desk, seat map and email", "Worth 23, but it takes 65 minutes, so something is left unfinished."],
          ],
          takeaway: "Start with the most value per minute, then see what fills the time left.", sources: src("ga6/time-boxing"),
        }),
        mcq({
          id: "p4q22", at: "ga6/night-watch", topic: "While you sleep",
          stem: ["The venue form opens once in the night, for **20 minutes**, at an unknown time. Farhan sets a free scheduler to check every 15 minutes. Its runs can start **up to 10 minutes late**. Is that safe?"],
          opts: [
            ["No: a late run can leave a gap of 25 minutes, longer than the opening", "On time at 1:00, late at 1:25. A door open from 1:02 to 1:22 is missed.", true],
            ["Yes: 15 minutes is less than 20, so a check must fall inside the opening", "That's true only when every run starts on time."],
            ["Yes: if one run is late, the next one will come even earlier to catch up", "Schedulers don't make up for lateness like that."],
            ["No: a form that opens at night can only be filled in by a human being", "A well-prepared script can do it."],
          ],
          takeaway: "Compare the opening with the longest possible gap, not the planned one.", sources: src("ga6/night-watch"),
        }),
        msq({
          id: "p4q23", at: "ga3/diagnose-first", topic: "Diagnose first",
          stem: ["At 23:40 the ticket site starts to fail for some visitors. The cause is unknown. Which steps are sensible **before** changing anything? Select all that apply."],
          opts: [
            ["Read the error logs from 23:35 onwards", "Looking changes nothing, and the first errors say a lot.", true],
            ["Check what was released or changed around 23:40", "Sudden failures usually follow a change.", true],
            ["Compare one visit that fails with one that works", "The difference between them points towards the cause.", true],
            ["Restart every container and clear its logs", "This changes the system and destroys the evidence."],
            ["Update every library to its newest version", "Many changes at once, for no reason. If it gets better or worse, you won't know why."],
          ],
          takeaway: "Look, compare, narrow it down. Then make one change.", sources: src("ga3/diagnose-first"),
        }),
        mcq({
          id: "p4q24", at: "ga5/forecast-ranges", topic: "Forecasts with a range",
          stem: ["Farhan guesses tomorrow's visitors for a prize. A range of ±50 pays 10 points, ±100 pays 8, ±200 pays 6 and ±400 pays 3. Judging by earlier guesses, the chances of being right are **20%, 50%, 80% and 100%**. Which is the best bet?"],
          opts: [
            ["±200", "0.8 × 6 = 4.8, the highest average.", true],
            ["±50", "0.2 × 10 = 2. A big prize that he rarely gets."],
            ["±100", "0.5 × 8 = 4. Good, but not the best."],
            ["±400", "1.0 × 3 = 3. Always right, for a small prize."],
          ],
          takeaway: "Multiply the chance by the reward.", sources: src("ga5/forecast-ranges"),
        }),
        mcq({
          id: "p4q25", at: "ga6/overlapping-time", topic: "Counting time",
          stem: ["Volunteers are paid for time present. Noor's scans: gate 18:00–21:00, stage 20:30–22:00, desk 22:00–22:10. The rule: **first** join stays that touch or overlap, **then** drop any shorter than 15 minutes. How long was Noor there?"],
          opts: [
            ["4 hours 10 minutes", "All three join into 18:00–22:10. Nothing is left to drop.", true],
            ["4 hours", "This drops the desk stay before joining it. The rule says to join first."],
            ["4 hours 40 minutes", "This adds up all three and counts 20:30–21:00 twice."],
            ["4 hours 30 minutes", "This drops the desk stay and also counts the overlap twice."],
          ],
          takeaway: "Join first, then apply the rules, in the order they're written.", sources: src("ga6/overlapping-time"),
        }),
      ],
    },
    {
      id: "report", title: "The report afterwards",
      setup: ["The dean wants a report. Isha has thousands of messages, 700 documents and one sentence of instructions: “Tell us how it went.”"],
      questions: [
        mcq({
          id: "p4q26", at: "ga8/elicitation", topic: "Finding out what they want",
          stem: ["What should Isha do first?"],
          opts: [
            ["Ask what decision the report is for, and which numbers would change it", "Now she knows what matters before she spends a week on it.", true],
            ["Ask “You want a summary of the good parts, right?” and get started", "A leading question. A busy dean will just say yes."],
            ["Write a report on everything, so that whatever they need is in there", "Nobody finds one fact in a hundred pages."],
            ["Let an AI guess what most deans want, and write that report instead", "It can't know what this dean has to decide."],
          ],
          takeaway: "Find the decision behind the request.", sources: src("ga8/elicitation"),
        }),
        mcq({
          id: "p4q27", at: "ga8/research-agents", topic: "Research on a budget",
          stem: ["An agent must explain why the food budget doubled, and may open 20 of the 700 documents. Which is the best start?"],
          opts: [
            ["Open the final food bill, then follow the order numbers that it mentions", "Each reference leads to a document from the same story.", true],
            ["Open the 20 newest documents, because the latest ones are the most correct", "New doesn't mean relevant. Most won't be about food at all."],
            ["Open one document from each folder, so that every team is represented", "Even coverage spends the budget on teams that have nothing to do with it."],
            ["Open none, and ask the model what usually makes food budgets double", "That's a general answer without any evidence from this fest."],
          ],
          takeaway: "Start at one solid lead and follow its references.", sources: src("ga8/research-agents"),
        }),
        mcq({
          id: "p4q28", at: "ga5/model-agreement", topic: "Do models agree?",
          stem: ["Isha searches the messages with two embedding models. For “angry about parking”, they share **1 of their top 10**. For most other searches, they share 8 or 9. What's a sensible next step?"],
          opts: [
            ["Read both lists for the parking search and see which one fits better", "Disagreement shows where to look. Only the messages show who's right.", true],
            ["Trust the first model, because it was the one that was installed first", "The order of installing says nothing about quality."],
            ["Average the two models' vectors, and search once more with the result", "Their numbers live in different spaces, so averaging them has no meaning."],
            ["Ignore the parking search, because the models agree on all the others", "It may be the most interesting one: one of the models is missing something."],
          ],
          takeaway: "Use disagreement to choose what to check by hand.", sources: src("ga5/model-agreement"),
        }),
        mcq({
          id: "p4q29", at: "ga8/smart-search", topic: "The best question",
          stem: ["One of **32** changes made that evening slowed the site down. Isha can test the site with any number of the changes applied, in order. How many tests does she need if she plans well?"],
          opts: [
            ["5", "Halve it each time: 32 → 16 → 8 → 4 → 2 → 1. `git bisect` works like this.", true],
            ["16", "Trying one after another takes about this many on average."],
            ["31", "That's the worst case when you test them one by one."],
            ["1", "One test can only cut the list in half."],
          ],
          takeaway: "Ask the question that halves what's left.", sources: src("ga8/smart-search"),
        }),
        msq({
          id: "p4q30", at: "ga8/formal-specs", topic: "Rules and solvers",
          stem: ["For next year, Isha wants a shift plan for 80 volunteers. An LLM turns the written rules into constraints, and a solver finds the plan. Where can this **still** go wrong? Select all that apply."],
          opts: [
            ["The LLM turns “at least two people” into “exactly two”", "The solver follows the wrong rule perfectly.", true],
            ["A rule that everybody knows was never written down", "The solver can't obey a rule that it was never given.", true],
            ["The solver returns a plan that breaks one of its own constraints", "That's the one thing it guarantees not to do."],
            ["The solver gets tired after 50 volunteers and guesses the rest", "It may need longer, but it doesn't guess."],
            ["The solver's plan is polite but doesn't give any names", "It returns exact assignments, not chatty text."],
          ],
          takeaway: "A solver guarantees the rules it was given. Check that they're the right ones.", sources: src("ga8/formal-specs"),
        }),
      ],
    },
  ],
};
