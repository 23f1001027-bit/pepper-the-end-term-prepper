import { fromTheGA } from "../ga-make";

/** Week 3: the ideas the GA adds. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(3, [
  ["Approvals", "approvals", "On file: “Book **one** taxi for Meena, up to ₹600, on Monday.” Which requests does this approval cover? Pick all that apply.",
    ["A ₹550 taxi for Meena on Monday, the first one booked", "A ₹600 taxi for Meena on Monday, the first one booked"], ["A second taxi for Meena on Monday for ₹300", "A ₹550 taxi for Meena's brother on Monday", "A ₹620 taxi for Meena on Monday, because it's nearly the same"],
    "“Up to ₹600” includes 600. A second trip, another passenger or ₹20 extra are all outside what was approved.", "mailroom-agent"],
  ["Diagnose first", "diagnose-first", "An app is slow. An agent may run **read-only checks** freely, but every **change** needs a reason. What should it do first?",
    ["Look at the logs and recent changes to find the likely cause"], ["Restart the server, because that often helps and only takes a minute", "Delete old files to make room", "Say it's fixed, then watch for complaints"],
    "Checks are safe and point to the cause. A restart may hide the problem and wipe the clues.", "incident-agent"],
  ["Landmarks", "landmarks", "You morph photo A into photo B by simply fading one into the other. Halfway there, the face has **four eyes**. What was missing?",
    ["Matching points, so each eye moves to its partner while the colours blend"], ["More frames per second, so that the change looks smooth and the extra eyes go by too quickly to see", "A higher resolution", "A PNG file instead of a JPEG"],
    "Fading mixes colours but moves nothing. First match the features, then move and blend them together.", "face-morph-video"],
]);
