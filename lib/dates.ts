export const ET_DATE = new Date("2027-01-10T00:00:00+05:30");
export const ET_LABEL = "10 January 2027";
/** When the countdowns go away: the exam day is over. */
export const ET_OVER = Date.parse("2027-01-11T00:00:00+05:30");

/**
 * From this moment Pepper is a preserved copy to look around in: nobody can sign in, the server hands out nobody's
 * data, and visitors explore as a made-up student (lib/demo.ts). NEXT_PUBLIC_PEPPER_ARCHIVE_AT moves it, for testing.
 */
export const ARCHIVE_AT = Date.parse(process.env.NEXT_PUBLIC_PEPPER_ARCHIVE_AT || "2027-01-12T00:00:00+05:30");
/** For the server, which keeps running past the moment. */
export const isArchived = () => Date.now() >= ARCHIVE_AT;
/** For the browser: decided once per page load, so a tab that's open at the time never mixes real and made-up data. */
export const archived = isArchived();
export const DEMO_USER = { email: "demo.student@example.com", name: "Demo Student", createdAt: "2026-12-19T09:00:00.000Z" };
