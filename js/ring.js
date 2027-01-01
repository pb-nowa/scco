/* Pen marks. The circle around "See the concert" draws itself when it scrolls into view,
   and is drawn again, wobbling like the staff, when a mouse points at it.
   Without JavaScript the link is simply underlined. The About page has a pen underline too,
   and the Hello World program has notes scribbled on it, the way players mark their parts. */
import { animate, everyFrame, still } from "./motion.js?v=b161b28";

const SVG = "http://www.w3.org/2000/svg";
// One loop of a pen, overshooting where it started. Corner to corner is 0 to 1.
const LOOP = [[0.753, 0.05], [0.5, -0.04], [0.147, 0.017], [0.047, 0.3], [-0.053, 0.6], [0.113, 0.9], [0.393, 0.958], [0.687, 1.017], [0.98, 0.867], [0.997, 0.5], [1.01, 0.167], [0.713, -0.017], [0.373, 0.075]];
// Under the words and part of the way back, without lifting the pen.
const UNDER = [[-0.015, 1.03], [0.28, 0.95], [0.66, 0.94], [1, 0.985], [1.05, 0.995], [0.99, 1.02], [0.9, 1.035], [0.66, 1.07], [0.44, 1.085], [0.27, 1.15]];
const HIDDEN = { strokeDashoffset: 1.02 }, DRAWN = { strokeDashoffset: 0 };

function addPen(box) {
  const svg = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
  svg.setAttribute("class", "ring");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("pathLength", "1");
  svg.append(path);
  box.append(svg);
  return path;
}

/** Underlines some words. Returns { draw, stop }. */
export function penUnderline(words) {
  const path = addPen(words);
  const resized = new ResizeObserver(() => {
    const spots = UNDER.map(([x, y]) => `${(x * words.offsetWidth).toFixed(1)} ${(y * words.offsetHeight).toFixed(1)}`);
    path.setAttribute("d", `M${spots[0]}C${spots.slice(1).join(" ")}`);
  });
  resized.observe(words);
  return { draw: () => animate(path, [HIDDEN, DRAWN], 900, 250, "cubic-bezier(.5,.1,.3,1)"), stop: () => resized.disconnect() };
}

/** Draws a scribble that is already in the page, one stroke after another.
    `pace` is milliseconds per unit of line. Returns { draw }, and draw() returns a promise for when the pen lifts. */
export function penScribble(svg, pace = 1.4) {
  const strokes = [...svg.querySelectorAll("path")];
  strokes.forEach((path) => { path.style.strokeDashoffset = HIDDEN.strokeDashoffset; });
  return {
    draw() {
      let delay = 200, last;
      strokes.forEach((path) => {
        const ms = 40 + path.getTotalLength() * pace;
        last = animate(path, [HIDDEN, DRAWN], ms, delay, "ease-in-out");
        delay += ms + 25;
      });
      return last.finished;
    },
  };
}

/** Circles a link. Returns a function that stops it. */
export function startRing(link) {
  const path = addPen(link);
  let width = 0, height = 0, wobble = 0, seen = false, pen = null;

  const shape = (t) => {
    const spots = LOOP.map(([x, y], i) => `${(x * width + wobble * Math.sin(t * 34 + i * 1.9)).toFixed(1)} ${(y * height + wobble * Math.cos(t * 38 + i * 2.3)).toFixed(1)}`);
    path.setAttribute("d", `M${spots[0]}C${spots.slice(1).join(" ")}`);
  };
  const draw = (ms, delay) => { pen = animate(path, [HIDDEN, DRAWN], ms, delay, "cubic-bezier(.5,.1,.3,1)"); };
  const redraw = () => {
    if (!seen || still || pen.playState === "running") return;
    wobble = height * 0.03;
    draw(650, 0);
  };
  // Not on touch: it gets in the way of pressing and holding the link.
  link.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") redraw(); });
  link.addEventListener("focus", () => { if (link.matches(":focus-visible")) redraw(); });

  const resized = new ResizeObserver(() => { width = link.offsetWidth; height = link.offsetHeight; shape(0); });
  resized.observe(link);
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || seen) return;
    seen = true;
    draw(1000, 200);
  }, { threshold: 0.7 });
  watcher.observe(link);
  const stop = everyFrame((t, dt) => {
    if (!wobble) return;
    wobble = wobble < 0.05 ? 0 : wobble * Math.pow(0.03, dt);
    shape(t);
  });
  return () => { stop(); resized.disconnect(); watcher.disconnect(); };
}
