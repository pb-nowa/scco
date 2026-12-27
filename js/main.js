import { applyQuote } from "./quote-options.js?v=11ff233-q1";
/* Starts everything. */
import { startMenu } from "./menu.js?v=11ff233-q1";
import { startNavigation } from "./navigate.js?v=11ff233-q1";
import { playLoader } from "./loader.js?v=11ff233-q1";
import { startSmoothWheel } from "./smooth-wheel.js?v=11ff233-q1";

window.sccoReady = true;
applyQuote(document);
startMenu();
startSmoothWheel();
const { page, arrive } = startNavigation();
const y = history.state?.y;

if (document.documentElement.classList.contains("is-loading")) {
  if (y) scrollTo({ top: 0, behavior: "instant" });
  await Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1200))]);
  playLoader(document.querySelector("main"), page);
} else {
  arrive({ y, hash: location.hash });
}
