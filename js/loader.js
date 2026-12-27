/* Loading screen, once per visit: a note hops along a staff,
   then the staff slides into its place on the home page. */
import { animate, everyFrame, isWide, rise, unit, RISE } from "./motion.js";

const clamp = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - Math.pow(1 - n, 3);
const easeInOut = (n) => n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;

export function playLoader(main, page) {
  const u = unit(), wide = isWide(), W = innerWidth, H = innerHeight;
  const gap = (wide ? 24 : 12) * u, middle = H * 0.5 - gap * 2;
  const lineY = (i) => middle + i * gap;
  const note = (j) => wide ? [W / 2 + (j - 2) * 200 * u, lineY(4 - j)] : [(75 + 60 * j) * u, lineY(4 - j)];
  const start = wide ? [note(0)[0] - 230 * u, lineY(4) + 62 * u] : [15 * u, lineY(4) + 24 * u];
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "loader");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = "<path></path>".repeat(5) + `<circle r="${(wide ? 13 : 8) * u}" cx="-60" fill="currentColor"></circle>`;
  document.body.append(svg);
  const paths = [...svg.querySelectorAll("path")], dot = svg.querySelector("circle"), shake = [0, 0, 0, 0, 0];
  const place = (x, y) => { dot.setAttribute("cx", x); dot.setAttribute("cy", y); };
  const { points } = page.staff;
  let began = null, hopped = -1, revealed = false;

  const reveal = () => {
    revealed = true;
    document.documentElement.classList.remove("is-loading");
    rise(main.querySelector("h1"), 250);
    animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, 300).onfinish = (e) => e.target.cancel();
    animate(main.querySelector(".next"), [{ transform: `translateY(${160 * u}px)` }, { transform: "none" }], 800, 450, RISE).onfinish = (e) => e.target.cancel();
    animate(document.querySelector(".header"), [{ opacity: 0 }, { opacity: 1 }], 400, 800).onfinish = (e) => e.target.cancel();
  };

  return new Promise((done) => {
    const stop = everyFrame((t, dt) => {
      began ??= t;
      const s = t - began, morph = easeInOut(clamp((s - 1.75) / 0.85));
      const mix = (a, b) => a + (b - a) * morph;
      paths.forEach((p, i) => {
        shake[i] *= Math.pow(0.02, dt);
        const y = lineY(i), grown = W * easeOut(clamp((s - i * 0.07) / 0.65));
        const wobble = shake[i] * u * Math.sin(t * 45) * (1 - morph) * (wide ? 3.4 : 2);
        const offset = (i - 2) * (wide ? 9 : 6) * u;
        const from = wide ? [mix(0, -20), mix(y, points[0][1] + offset)] : [mix(0, 44 * u - offset), mix(y, points[0][1])];
        const to = wide ? [mix(grown, W - 230 * u), from[1]] : [mix(grown, 44 * u - offset), mix(y, points[3][1])];
        p.setAttribute("d", `M${from}Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + wobble} ${to}`);
      });
      const hop = (s - 0.5) / 0.22, n = Math.floor(hop), part = hop - n;
      if (hop >= 0 && n < 5) {
        const a = n ? note(n - 1) : start, b = note(n);
        place(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part - (wide ? 90 : 46) * u * 2.4 * part * (1 - part));
      }
      if (n > hopped && n >= 1 && n <= 5) { hopped = n; shake[5 - n] = 7; }
      if (n >= 5) place(note(4)[0], note(4)[1] + H * 0.6 * clamp((s - 1.75) / 0.5) ** 2);
      if (s > 1.75 && !revealed) reveal();
      if (s > 2.7) { stop(); page.settle(); svg.remove(); done(); }
    });
  });
}
