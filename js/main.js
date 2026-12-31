/* Starts everything. */
import { startMenu } from "./menu.js?v=3072683-d7";
import { startNavigation } from "./navigate.js?v=3072683-d7";
import { playLoader } from "./loader.js?v=3072683-d7";
import { startSmoothWheel } from "./smooth-wheel.js?v=3072683-d7";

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
