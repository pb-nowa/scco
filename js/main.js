/* Starts everything. */
import { startMenu } from "./menu.js?v=875d5d0-i1";
import { startNavigation } from "./navigate.js?v=875d5d0-i1";
import { playOption, addChooser } from "./loader-options.js?v=875d5d0-i1";
import { playLoader } from "./loader.js?v=875d5d0-i1";
import { startSmoothWheel } from "./smooth-wheel.js?v=875d5d0-i1";

window.sccoReady = true;
startMenu();
startSmoothWheel();
const { page, arrive } = startNavigation();
const y = history.state?.y;

if (document.documentElement.classList.contains("is-loading")) {
  if (y) scrollTo({ top: 0, behavior: "instant" });
  await Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1200))]);
  const kind = new URLSearchParams(location.search).get("intro");
  if (kind && kind !== "now") playOption(kind, document.querySelector("main"), page);
  else playLoader(document.querySelector("main"), page);
} else {
  arrive({ y, hash: location.hash });
}

if (location.search.includes("intro=")) addChooser(new URLSearchParams(location.search).get("intro"));
