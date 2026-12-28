/* The hand-drawn five-line staff that follows the page down as you scroll. */
import { isWide, still } from "./motion.js?v=c65ac00-icons3";
import { lastScroll } from "./scroll.js?v=c65ac00-icons3";

const SVG = "http://www.w3.org/2000/svg";
const STEPS = 160;

/** Smooth curve through the given points. */
function spline(points) {
  const p = [points[0], ...points, points.at(-1)];
  const out = [];
  for (let i = 1; i < p.length - 2; i++) {
    for (let j = 0; j < 14; j++) {
      const t = j / 14;
      out.push([0, 1].map((k) => {
        const [a, b, c, d] = [p[i - 1][k], p[i][k], p[i + 1][k], p[i + 2][k]];
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      }));
    }
  }
  out.push(points.at(-1));
  return out;
}

export class Staff {
  /** measure() returns { points, top, row, left, dotY, u }: where the staff runs on this page.
      The lines follow `points`, then turn left at `top`, `top + row`, and so on. */
  constructor(svg, measure) {
    this.svg = svg;
    this.measure = measure;
    this.shown = [0, 0, 0, 0, 0];
    this.shake = 0;
    this.clock = 0; // time as the sway sees it
    this.pace = 1;
    svg.innerHTML = '<path pathLength="1"></path>'.repeat(5);
    this.paths = [...svg.children];
    this.dot = document.createElementNS(SVG, "circle");
    this.dot.setAttribute("fill", "currentColor");
    this.dot.setAttribute("opacity", 0);
    svg.append(this.dot);
    this.build();
  }

  build() {
    const page = this.svg.parentElement;
    Object.assign(this, this.measure());
    this.svg.setAttribute("width", page.clientWidth);
    this.svg.setAttribute("height", page.clientHeight);
    this.curve = spline(this.points);
    this.dotAt = this.curve.reduce((best, p, j) => Math.abs(p[1] - this.dotY) < Math.abs(this.curve[best][1] - this.dotY) ? j : best, 0);
    this.dot.setAttribute("r", (isWide() ? 7 : 4.5) * this.u);
    this.depths = null;
    this.stale = true;
  }

  line(i, t) {
    const { curve, u: unit } = this;
    const wide = isWide();
    const n = curve.length - 1;
    const offset = (i - 2) * (wide ? 9 : 6);
    let d = "", x = 0, y = 0;
    for (let j = 0; j <= n; j++) {
      const a = curve[Math.max(0, j - 1)], b = curve[Math.min(n, j + 1)];
      const dx = j === n ? 0 : b[0] - a[0], dy = j === n ? 1 : b[1] - a[1];
      const length = Math.hypot(dx, dy) || 1, along = j / n, middle = Math.sin(Math.PI * along);
      const drift = (wide ? 4 : 2.2) * Math.sin(along * 7 - t * 0.5 + i * 0.35);
      const ripple = this.shake * (wide ? 5 : 2.4) * Math.sin(along * 22) * Math.sin(t * 9 + i * 0.4);
      const w = unit * (offset * (1 + 0.55 * middle * Math.sin(along * 9 + 1)) + middle * (drift + ripple));
      x = curve[j][0] + dy / length * w;
      y = curve[j][1] - dx / length * w;
      if (i === 2 && j === this.dotAt) this.dotPoint = [x, y];
      d += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    const end = this.top + i * this.row, r = (wide ? 40 : 26) * unit;
    return d + `L${x.toFixed(1)} ${end - r}Q${x.toFixed(1)} ${end} ${(x - r).toFixed(1)} ${end}H${this.left}`;
  }

  /** How far along line i you can get before passing `goal` pixels down the page. */
  reach(i, goal) {
    let m = 0;
    while (m < STEPS && this.depths[i][m + 1] <= goal) m++;
    return m / STEPS;
  }

  draw(goal, dt, settle = still) {
    // Phones hold the sway while the page is moving, so scrolling stays smooth.
    const hold = still || (!isWide() && performance.now() - lastScroll < 160);
    this.pace = hold ? 0 : Math.min(1, this.pace + dt * 1.5);
    this.clock += dt * this.pace;
    if (this.pace || this.stale) {
      this.shake *= Math.pow(0.4, dt);
      this.paths.forEach((p, i) => p.setAttribute("d", this.line(i, this.clock)));
      this.stale = false;
    }
    this.depths ??= this.paths.map((p) => {
      const length = p.getTotalLength();
      return Array.from({ length: STEPS + 1 }, (_, m) => p.getPointAtLength(length * m / STEPS).y);
    });
    this.paths.forEach((p, i) => {
      const gap = Math.max(0, this.reach(i, goal) - this.shown[i]);
      this.shown[i] += settle ? gap : Math.min(gap, dt * (0.03 + gap * 1.6));
      if (gap || settle) p.style.strokeDashoffset = 1 - this.shown[i];
    });
    const passed = this.shown[2] >= this.depths[2].findIndex((y) => y >= this.dotY) / STEPS;
    this.dot.setAttribute("cx", this.dotPoint[0]);
    this.dot.setAttribute("cy", this.dotPoint[1]);
    this.dot.setAttribute("opacity", passed ? 1 : 0);
  }
}
