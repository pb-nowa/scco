/* Lines that vibrate when plucked: link underlines and the menu. */
import { everyFrame, still } from "./motion.js?v=c65ac00-icons2";

const SVG = "http://www.w3.org/2000/svg";
const strings = new Set();

export function addString(host, { force = 6, swing = 2, area = host } = {}) {
  const svg = document.createElementNS(SVG, "svg");
  const path = document.createElementNS(SVG, "path");
  svg.setAttribute("class", "string");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("pathLength", "1");
  svg.append(path);
  host.append(svg);
  const string = { host, path, swing, amount: 0, width: 0, drawn: false, pluck: () => { string.amount = force; } };
  area.addEventListener("pointerenter", string.pluck);
  area.addEventListener("focus", string.pluck);
  strings.add(string);
  return string;
}

export function addLinkStrings(box) {
  box.querySelectorAll(".link").forEach((link) => addString(link, { area: link.closest("a") ?? link }));
}

addEventListener("resize", () => strings.forEach((s) => { s.width = 0; }));
document.fonts.ready.then(() => strings.forEach((s) => { s.width = 0; }));

everyFrame((t, dt) => strings.forEach((s) => {
  if (!s.host.isConnected) return strings.delete(s);
  if (!s.width) { s.width = s.host.offsetWidth; s.drawn = false; }
  if (!s.width) return; // hidden for now
  if (s.amount < 0.02 && s.drawn) return;
  s.amount = s.amount < 0.02 ? 0 : s.amount * Math.pow(0.03, dt);
  const bend = still ? 0 : s.amount * s.swing * Math.sin(t * 42);
  s.path.setAttribute("d", `M0 8Q${s.width / 2} ${(8 + bend).toFixed(2)} ${s.width} 8`);
  s.drawn = true;
}));
