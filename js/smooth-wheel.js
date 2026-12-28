/* Softens mouse-wheel and trackpad scrolling on desktop: the page glides to where you scrolled
   instead of stepping. Touch, keyboard and the scrollbar keep their normal behaviour. */
import { everyFrame, still } from "./motion.js?v=c65ac00-icons2";

const SPEED = 11; // higher is snappier, lower is floatier
let place = 0, goal = 0, gliding = false;

const limit = (y) => Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, y));

export function startSmoothWheel() {
  if (still || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  addEventListener("wheel", (e) => {
    const elsewhere = document.documentElement.matches(".menu-open, .is-loading, .is-locked") || document.querySelector("dialog[open]");
    if (elsewhere || e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!gliding) place = goal = scrollY;
    gliding = true;
    goal = limit(goal + e.deltaY * [1, 40, innerHeight][e.deltaMode]);
  }, { passive: false });

  everyFrame((t, dt) => {
    if (!gliding) return;
    if (document.documentElement.matches(".is-locked")) { gliding = false; return; }
    // Something else moved the page (a link, a key, a new page): let it.
    if (Math.abs(scrollY - place) > 3) { gliding = false; return; }
    place += (goal - place) * (1 - Math.exp(-SPEED * dt));
    if (Math.abs(goal - place) < 0.4) { place = goal; gliding = false; }
    scrollTo({ top: place, behavior: "instant" });
  });
}
