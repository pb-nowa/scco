/* Loading screen, once per visit: a note hops along a staff,
   then its lines flow into the staff on the home page. */
import { animate, everyFrame, isWide, rise, unit, RISE } from "./motion.js?v=875d5d0-i1";

const MORPH = 1.75; // seconds in, when the lines start becoming the staff
const POINTS = 96;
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
  let began = null, hopped = -1, revealed = false;

  const reveal = () => {
    revealed = true;
    document.documentElement.classList.remove("is-loading");
    rise(main.querySelector("h1"), 250);
    animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, 300).onfinish = (e) => e.target.cancel();
    animate(main.querySelector(".next"), [{ transform: `translateY(${160 * u}px)` }, { transform: "none" }], 800, 450, RISE).onfinish = (e) => e.target.cancel();
    animate(document.querySelector(".header"), [{ opacity: 0 }, { opacity: 1 }], 400, 800).onfinish = (e) => e.target.cancel();
  };

  /* Each loading line turns into one line of the real staff, which holds still until the two
     swap, so they end in exactly the same place. The order is reversed because the staff's
     first line is its lowest. Measuring the staff is slow, so it only happens up front. */
  const staffLines = [...page.staff.paths].reverse();
  const staffWidth = parseFloat(getComputedStyle(staffLines[0]).strokeWidth);
  page.staff.svg.style.visibility = "hidden";

  let ends;
  const measureStaff = () => {
    page.drawStaff();
    ends = staffLines.map((path, i) => {
      const length = path.getTotalLength() * page.staff.shown[4 - i];
      return Array.from({ length: POINTS + 1 }, (_, k) => path.getPointAtLength(length * k / POINTS));
    });
  };
  measureStaff();

  const drawLine = (i, s, t) => {
    const grown = W * easeOut(clamp((s - i * 0.07) / 0.65));
    const wobble = shake[i] * u * Math.sin(t * 45) * (wide ? 3.4 : 2);
    let d = "";
    for (let k = 0; k <= POINTS; k++) {
      const along = k / POINTS;
      // The change travels along the line, so it reads as one gesture.
      const morph = easeInOut(clamp((s - MORPH - along * 0.28) / 0.85));
      let x = grown * along, y = lineY(i) + 2 * along * (1 - along) * wobble;
      if (morph) {
        const end = ends[i][k];
        x += (end.x - x) * morph;
        y += (end.y - scrollY - y) * morph;
      }
      d += (k ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
    }
    paths[i].setAttribute("d", d);
    paths[i].style.strokeWidth = 1.4 + (staffWidth - 1.4) * clamp((s - MORPH) / 1.2);
  };

  return new Promise((done) => {
    const stop = everyFrame((t, dt) => {
      began ??= t;
      const s = t - began;
      if (page.staff.stale) measureStaff(); // the page changed shape: aim again
      paths.forEach((_, i) => {
        shake[i] *= Math.pow(0.02, dt);
        drawLine(i, s, t);
      });
      const hop = (s - 0.5) / 0.22, n = Math.floor(hop), part = hop - n;
      if (hop >= 0 && n < 5) {
        const a = n ? note(n - 1) : start, b = note(n);
        place(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part - (wide ? 90 : 46) * u * 2.4 * part * (1 - part));
      }
      if (n > hopped && n >= 1 && n <= 5) { hopped = n; shake[5 - n] = 7; }
      if (n >= 5) place(note(4)[0], note(4)[1] + H * 0.6 * clamp((s - MORPH) / 0.5) ** 2);
      if (s > MORPH && !revealed) reveal();
      if (s > MORPH + 1.25) {
        stop();
        page.staff.svg.style.visibility = "";
        page.staff.play();
        svg.remove();
        done();
      }
    });
  });
}
