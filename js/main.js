/* Starts everything. */
import { startMenu } from "./menu.js?v=06938de";
import { startNavigation } from "./navigate.js?v=06938de";
import { playLoader } from "./loader.js?v=06938de";
import { startSmoothWheel } from "./smooth-wheel.js?v=06938de";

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
