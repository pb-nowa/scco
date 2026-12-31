/* Keeps the orange tab on the home page up to date: "tomorrow!", "today", then "Thanks for coming!".
   The date comes from the page itself. Any other day, the tab says what the HTML says. */
const LENGTH = 90 * 60 * 1000; // the concert, in milliseconds
const DAY = 24 * 60 * 60 * 1000;
const dayInCalifornia = (ms) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });

export function updateNextConcert(main) {
  const start = Date.parse(main.querySelector(".next__date time").dateTime), now = Date.now();
  const words = main.querySelector(".hero__next .link");
  if (now > start + LENGTH) words.textContent = "Thanks for coming!";
  else if (dayInCalifornia(now) === dayInCalifornia(start)) words.textContent = "Today at 10:00 am";
  else if (dayInCalifornia(now + DAY) === dayInCalifornia(start)) words.textContent = "Next concert: tomorrow!";
}
