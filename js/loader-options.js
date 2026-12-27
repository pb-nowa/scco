/* Preview only: four ways to get from the loading screen to the home page. */
import { animate, everyFrame, isWide, rise, unit, RISE, WIPE } from "./motion.js?v=875d5d0-i1";

const clamp = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - Math.pow(1 - n, 3);
const easeInOut = (n) => n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;
const NS = "http://www.w3.org/2000/svg";
const clean = (a) => { a.onfinish = () => a.cancel(); };

function reveal(main, { name = 0, video = 100, block = 200, blockFrames }) {
  document.documentElement.classList.remove("is-loading");
  const u = unit();
  rise(main.querySelector("h1"), name);
  clean(animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, video));
  if (blockFrames) clean(animate(main.querySelector(".next"), blockFrames, 650, block, WIPE));
  else clean(animate(main.querySelector(".next"), [{ transform: `translateY(${160 * u}px)` }, { transform: "none" }], 800, block, RISE));
  clean(animate(document.querySelector(".header"), [{ opacity: 0 }, { opacity: 1 }], 400, name + 500));
}

export function playOption(kind, main, page) {
  const u = unit(), wide = isWide(), W = innerWidth, H = innerHeight;
  const gap = (wide ? 24 : 12) * u, middle = H * 0.5 - gap * 2, lineY = (i) => middle + i * gap;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "loader");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = "<path></path>".repeat(kind === "c" ? 0 : 5) + `<circle r="${(wide ? 13 : 8) * u}" cx="-60" cy="-60" fill="currentColor"></circle>`;
  document.body.append(svg);
  const paths = [...svg.querySelectorAll("path")], dot = svg.querySelector("circle"), shake = [0, 0, 0, 0, 0];
  const place = (x, y) => { dot.setAttribute("cx", x); dot.setAttribute("cy", y); };
  if (kind === "b") Object.assign(svg.style, { background: "var(--plum)", color: "var(--pink)" });

  // Where the note lands: up the loading staff, or along the real one (option C).
  let start = wide ? [W / 2 - 630 * u, lineY(4) + 62 * u] : [15 * u, lineY(4) + 24 * u];
  let note = (j) => wide ? [W / 2 + (j - 2) * 200 * u, lineY(4 - j)] : [(75 + 60 * j) * u, lineY(4 - j)];
  let first = 0.5, side = 0;
  const { staff } = page;
  if (kind === "c") {
    page.drawStaff();
    const spots = [0, 1, 2, 3, 4].map((j) => {
      const path = staff.paths[wide ? j : 4 - j], length = path.getTotalLength(), axis = wide ? "x" : "y";
      const goal = wide ? W * (0.14 + 0.165 * j) : staff.points[0][1] + (0.1 + 0.17 * j) * (H * 0.84 - staff.points[0][1]);
      let best = path.getPointAtLength(0);
      for (let k = 0; k <= 200; k++) {
        const p = path.getPointAtLength(length * k / 200);
        if (Math.abs(p[axis] - goal) < Math.abs(best[axis] - goal)) best = p;
      }
      return [best.x, best.y];
    });
    staff.shown.fill(0);
    staff.paths.forEach((p) => { p.style.strokeDashoffset = 1; });
    staff.svg.style.visibility = "visible";
    note = (j) => spots[j];
    start = wide ? [-30, spots[0][1] - 40 * u] : [spots[0][0] + 10 * u, -20];
    first = 0.75;
    side = wide ? 0 : 1;
  }
  const last = first + 5 * 0.22, OUT = last + 0.12;
  const hopHeight = (wide ? 90 : 46) * u * 2.4;
  const blockTop = main.querySelector(".next").getBoundingClientRect().top;
  let began = null, hopped = -1, out = false;

  const leave = () => {
    out = true;
    if (kind === "a") { reveal(main, { name: 420, video: 480, block: 520 }); setTimeout(staff.play, 380); }
    if (kind === "b") {
      reveal(main, { name: 380, video: 300, block: 250 });
      animate(svg, [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], 800);
      setTimeout(staff.play, 750);
    }
    if (kind === "c") { reveal(main, { name: 60, video: 160, block: 260 }); staff.svg.style.visibility = ""; }
    if (kind === "d") {
      reveal(main, { name: 420, video: 480, block: 560, blockFrames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }] });
      setTimeout(staff.play, 900);
    }
  };

  return new Promise((done) => {
    const stop = everyFrame((t, dt) => {
      began ??= t;
      const s = t - began, o = s - OUT;
      if (kind === "c" && !out) staff.draw(H * 0.84, dt * 2.2);
      paths.forEach((p, i) => {
        shake[i] *= Math.pow(0.02, dt);
        const wobble = shake[i] * u * Math.sin(t * 45) * (wide ? 3.4 : 2);
        let from = 0, to = W * easeOut(clamp((s - i * 0.07) / 0.65)), y = lineY(i), width = 1.4;
        if (kind === "a") from = W * easeInOut(clamp((o - (4 - i) * 0.05) / 0.7));
        if (kind === "d") {
          y += (blockTop - y) * easeInOut(clamp((o - (4 - i) * 0.035) / 0.62));
          if (o > 0.72) p.style.opacity = 0;
        }
        p.style.strokeWidth = width;
        p.setAttribute("d", from >= W ? "" : `M${from} ${y}Q${(from + to) / 2} ${y + wobble} ${to} ${y}`);
      });
      const hop = (s - first) / 0.22, n = Math.floor(hop), part = hop - n;
      if (hop >= 0 && n < 5) {
        const a = n ? note(n - 1) : start, b = note(n), arc = hopHeight * part * (1 - part);
        place(a[0] + (b[0] - a[0]) * part + arc * side * 0.9, a[1] + (b[1] - a[1]) * part - arc * (side ? 0.15 : 1));
      }
      if (n > hopped && n >= 1 && n <= 5) { hopped = n; if (kind === "c") staff.shake = 0.35; else shake[5 - n] = 7; }
      if (n >= 5) {
        const [x, y] = note(4), g = clamp(o / 0.55);
        if (kind === "d") place(x, Math.min(y + H * 0.8 * g * g, H + 40)); // drops ahead of the lines
        else if (kind === "c" && !wide) place(x + 40 * u * g, y + H * 0.7 * g * g);
        else if (kind !== "b") place(x + W * 0.42 * g, y - hopHeight * 1.5 * g * (1 - g * 1.4)); // one last hop, off to the right
        else place(x, y);
      }
      if (o > 0 && !out) leave();
      if (o > 1.3) { stop(); if (kind === "c") staff.play(); svg.remove(); done(); }
      else if (kind === "c" && out) staff.draw(Math.max(scrollY + H * 0.84, staff.least ?? 0), dt);
    });
  });
}

export function addChooser(kind) {
  const bar = document.createElement("div");
  bar.innerHTML = ["now", "a", "b", "c", "d"].map((k) => `<a target="_self" href="?intro=${k}" style="padding:12px 14px;border-radius:99px;${k === kind ? "background:#ffc9d6;color:#43102f" : ""}">${k === "now" ? "Now" : k.toUpperCase()}</a>`).join("");
  bar.style.cssText = "position:fixed;z-index:60;left:50%;bottom:22px;transform:translateX(-50%);display:flex;padding:4px;border-radius:99px;background:#43102f;color:#ffc9d6;font:600 17px/1 Familjen Grotesk,sans-serif";
  document.body.append(bar);
}
