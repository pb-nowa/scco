/* The quotes on the home page: they slide along by themselves inside a speech bubble. */
import { isWide, still, unit, RISE } from "./motion.js?v=c65ac00-icons3";

const STAY = 5000; // how long each quote stays up, in ms

/** An uneven, hand-drawn speech bubble whose tail points at the name. */
function drawBubble(bubble) {
  const w = bubble.offsetWidth, h = bubble.offsetHeight, wide = isWide(), k = wide ? 1 : 0.55;
  const r = Math.min(h * 0.42, w * 0.2), tail = (wide ? 80 : 44) * unit();
  const a = Math.max(w * 0.12, 54), b = a + 74 * k;
  const svg = bubble.querySelector("svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.firstElementChild.setAttribute("d", `M${b} ${h - 3 * k}C${w * 0.5} ${h + 5 * k} ${w * 0.7} ${h - 7 * k} ${w - r} ${h - 2 * k}`
    + `C${w - r * 0.3} ${h} ${w - 2} ${h - r * 0.4} ${w - 5 * k} ${h - r}C${w - 9 * k} ${h * 0.5} ${w + 1} ${h * 0.45} ${w - 3 * k} ${r * 0.9}`
    + `C${w - 6 * k} ${r * 0.25} ${w - r * 0.4} ${4 * k} ${w - r * 1.1} ${5 * k}C${w * 0.6} ${-4 * k} ${w * 0.4} ${9 * k} ${r} ${3 * k}`
    + `C${r * 0.35} 1 ${3 * k} ${r * 0.3} ${4 * k} ${r}C${8 * k} ${h * 0.5} ${-2 * k} ${h * 0.6} ${5 * k} ${h - r * 0.9}`
    + `C${8 * k} ${h - r * 0.2} ${r * 0.4} ${h - 5 * k} ${a} ${h - 2 * k}C${a - 2 * k} ${h + tail * 0.45} ${a - 16 * k} ${h + tail * 0.75} ${a - 36 * k} ${h + tail}`
    + `C${a + 6 * k} ${h + tail * 0.88} ${b - 8 * k} ${h + tail * 0.45} ${b} ${h - 3 * k}Z`);
}

/** Start the quotes. Returns a function that stops them. */
export function startQuotes(main) {
  const box = main.querySelector(".quotes"), bubble = box.querySelector(".quotes__bubble");
  const items = [...box.querySelectorAll(".quotes__item")], dots = [...box.querySelectorAll(".quotes__dot")], pause = box.querySelector(".quotes__pause");
  let now = 0, clock = null, visible = false, paused = still;

  // The filling dot is also the timer, so the two can't disagree.
  const run = () => { if (visible && !paused) clock?.play(); else clock?.pause(); };
  const startClock = () => {
    clock?.cancel();
    clock = dots[now].firstElementChild.animate([{ backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%" }], STAY);
    clock.onfinish = () => show(now + 1, 1);
    run();
  };

  const slide = (item, side, entering) => {
    if (still) return;
    const [quote, tag] = item.children;
    const away = { transform: `translateX(${side * 30}%)`, opacity: 0, visibility: "visible" }, home = { transform: "none", opacity: 1, visibility: "visible" };
    const off = { transform: "translateY(30%) rotate(3deg)", opacity: 0, visibility: "visible" }, lifted = { transform: "scale(1.1) rotate(3deg)", opacity: 0, visibility: "visible" };
    const stuck = { opacity: 1, visibility: "visible" };
    if (entering) {
      quote.animate([away, home], { duration: 650, delay: 160, easing: RISE, fill: "backwards" });
      tag.animate([lifted, stuck], { duration: 420, delay: 380, easing: "cubic-bezier(.3,1.15,.5,1)", fill: "backwards" });
    } else {
      quote.animate([home, away], { duration: 300, easing: "ease-in" });
      tag.animate([stuck, off], { duration: 300, easing: "ease-in" });
    }
  };

  function show(n, way) {
    n = (n + items.length) % items.length;
    if (n !== now) {
      slide(items[now], -way, false);
      slide(items[n], way, true);
      items.forEach((item, i) => { if (i === n) item.removeAttribute("aria-hidden"); else item.setAttribute("aria-hidden", "true"); });
      dots[now].removeAttribute("aria-current");
      dots[n].setAttribute("aria-current", "true");
      if (!still) bubble.querySelector("svg").animate([{ transform: "none" }, { transform: "scale(.975) rotate(-.5deg)" }, { transform: "scale(1.008)" }, { transform: "none" }], { duration: 650, easing: "ease-in-out" });
      now = n;
    }
    startClock();
  }

  const setPaused = (value) => {
    paused = value;
    box.classList.toggle("is-paused", paused);
    pause.setAttribute("aria-label", paused ? "Play quotes" : "Pause quotes");
    run();
  };
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i, i < now ? -1 : 1)));
  pause.addEventListener("click", () => setPaused(!paused));

  let from = null;
  bubble.addEventListener("touchstart", (e) => { from = e.touches[0]; }, { passive: true });
  bubble.addEventListener("touchend", (e) => {
    const x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) show(now + (x < 0 ? 1 : -1), x < 0 ? 1 : -1);
  });

  const resized = new ResizeObserver(() => drawBubble(bubble));
  resized.observe(bubble);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) box.classList.add("is-seen");
    run();
  }, { threshold: 0.4 });
  seen.observe(box);
  items.slice(1).forEach((item) => item.setAttribute("aria-hidden", "true"));
  setPaused(paused);
  startClock();
  return () => { clock.cancel(); resized.disconnect(); seen.disconnect(); };
}
