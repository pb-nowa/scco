/* Small animation helpers shared by everything else. */
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isWide = () => matchMedia("(min-width: 900px)").matches;

/** One pixel of the original design, scaled to this screen (matches --u in css/tokens.css). */
export const unit = () => isWide() ? Math.min(innerWidth, 1.65 * innerHeight) / 1440 : innerWidth / 390;

/** The extra margin either side on ultra-wide screens (matches --inset in css/tokens.css). */
export const inset = () => isWide() ? Math.max(0, (innerWidth - 1780 * unit()) / 2) : 0;

export const WIPE = "cubic-bezier(.7,0,.2,1)";
export const RISE = "cubic-bezier(.2,.8,.2,1)";

export function animate(el, frames, ms, delay = 0, easing = WIPE) {
  return el.animate(frames, { duration: still ? 0 : ms, delay: still ? 0 : delay, easing, fill: "both" });
}

/** Slide lines of type up into view. */
export function rise(box, delay = 0) {
  box.querySelectorAll(".rise__in").forEach((el, i) => {
    animate(el, [{ transform: "translateY(115%)" }, { transform: "none" }], 700, delay + i * 65, RISE);
  });
}

export const wait = (ms) => new Promise((done) => setTimeout(done, still ? 0 : ms));

/* One animation loop for the whole site. Each task gets (seconds, seconds since last frame). */
const tasks = new Set();
export function everyFrame(task) {
  tasks.add(task);
  return () => tasks.delete(task);
}
let last = 0;
requestAnimationFrame(function frame(ms) {
  requestAnimationFrame(frame);
  const t = ms / 1000;
  const dt = Math.min(0.05, t - last);
  last = t;
  tasks.forEach((task) => task(t, dt));
});
