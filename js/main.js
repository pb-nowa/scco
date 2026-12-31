/* Starts everything. */
import { startMenu } from "./menu.js?v=e0abb52-e5";
import { startNavigation } from "./navigate.js?v=e0abb52-e5";
import { playLoader } from "./loader.js?v=e0abb52-e5";
import { startSmoothWheel } from "./smooth-wheel.js?v=e0abb52-e5";

window.sccoReady = true;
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
