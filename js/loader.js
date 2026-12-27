/* Loading screen, once per visit: a note hops up a staff and off to the right, the lines
   slide out after it, and the home page's own staff draws itself in from the left. */
import { animate, everyFrame, isWide, rise, unit, RISE } from "./motion.js?v=3bf54eb-n3";

const HOP = 0.22; // seconds per hop
const FIRST_HOP = 0.5;
const LEAVE = FIRST_HOP + 5 * HOP + 0.12; // when the lines start to slide out
const clamp = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - Math.pow(1 - n, 3);
const easeInOut = (n) => n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;

function reveal(main, page) {
  const thenClear = (animation) => { animation.onfinish = () => animation.cancel(); };
  document.documentElement.classList.remove("is-loading");
  setTimeout(page.staff.play, 380);
  rise(main.querySelector("h1"), 420);
  thenClear(animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, 480));
  thenClear(animate(main.querySelector(".next"), [{ transform: `translateY(${160 * unit()}px)` }, { transform: "none" }], 800, 520, RISE));
  thenClear(animate(document.querySelector(".header"), [{ opacity: 0 }, { opacity: 1 }], 400, 920));
}

export function playLoader(main, page) {
  const u = unit(), wide = isWide(), W = innerWidth;
  const gap = (wide ? 24 : 12) * u, top = innerHeight / 2 - gap * 2;
  const lineY = (i) => top + i * gap;
  const note = (j) => wide ? [W / 2 + (j - 2) * 200 * u, lineY(4 - j)] : [(75 + 60 * j) * u, lineY(4 - j)];
  const start = wide ? [W / 2 - 630 * u, lineY(4) + 62 * u] : [15 * u, lineY(4) + 24 * u];
  const hopHeight = (wide ? 216 : 110) * u;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "loader");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = "<path></path>".repeat(5) + `<circle r="${(wide ? 13 : 8) * u}" cx="-60" cy="-60" fill="currentColor"></circle>`;
  document.body.append(svg);
  const lines = [...svg.querySelectorAll("path")], dot = svg.querySelector("circle"), shake = [0, 0, 0, 0, 0];
  const place = (x, y) => { dot.setAttribute("cx", x); dot.setAttribute("cy", y); };
  const root = document.documentElement;
  const block = (e) => e.preventDefault(); // some phones scroll even with overflow hidden
  root.classList.add("is-locked");
  addEventListener("touchmove", block, { passive: false });

  let began = null, landed = 0, leaving = false;

  const drawLines = (s, t, dt) => lines.forEach((line, i) => {
    shake[i] *= Math.pow(0.02, dt);
    const from = W * easeInOut(clamp((s - LEAVE - (4 - i) * 0.05) / 0.7));
    const to = W * easeOut(clamp((s - i * 0.07) / 0.65)), y = lineY(i);
    const wobble = shake[i] * u * Math.sin(t * 45) * (wide ? 3.4 : 2);
    line.setAttribute("d", from >= W ? "" : `M${from} ${y}Q${(from + to) / 2} ${y + wobble} ${to} ${y}`);
  });

  const moveNote = (s) => {
    const hops = (s - FIRST_HOP) / HOP, n = Math.floor(hops), part = hops - n;
    if (hops < 0) return;
    if (n < 5) {
      const a = n ? note(n - 1) : start, b = note(n);
      place(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part - hopHeight * part * (1 - part));
    } else { // one last hop, off to the right
      const [x, y] = note(4), away = clamp((s - LEAVE) / 0.55);
      place(x + W * 0.42 * away, y - hopHeight * 1.5 * away * (1 - away * 1.4));
    }
    if (n > landed && n <= 5) { landed = n; shake[5 - n] = 7; }
  };

  const stop = everyFrame((t, dt) => {
    began ??= t;
    const s = t - began;
    drawLines(s, t, dt);
    moveNote(s);
    if (s > LEAVE && !leaving) { leaving = true; reveal(main, page); }
    if (s > LEAVE + 1) {
      stop();
      svg.remove();
      root.classList.remove("is-locked");
      removeEventListener("touchmove", block);
    }
  });
}
