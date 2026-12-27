/* Types out the concert title. The full text is always in the HTML;
   screen readers get it whole, and the letters are only hidden while typing. */
import { still, isWide } from "./motion.js";

export function typeOut(title, delay, signal) {
  const text = title.textContent;
  const letters = [...text].map((letter) => {
    if (letter === "\n") return document.createTextNode(letter);
    const span = document.createElement("span");
    span.textContent = letter;
    return span;
  });
  const typed = letters.filter((l) => l.nodeType === 1);
  const cursor = Object.assign(document.createElement("span"), { className: "concert__cursor" });
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.append(...letters, cursor);
  const spoken = Object.assign(document.createElement("span"), { className: "visually-hidden", textContent: text.replace(/\s+/g, " ") });
  title.replaceChildren(spoken, visual);

  let count = still ? typed.length : 0;
  const placeCursor = () => {
    const done = count >= typed.length, letter = typed[Math.min(count, typed.length - 1)];
    const secondLine = letter.offsetTop > typed[0].offsetTop + 5;
    // Distances from the design, where the title was 256 (desktop) or 108 (phone) tall.
    const [size, gap, end, top, line] = isWide() ? [256, 10, 16, 31, 186] : [108, 4, 4, 12, 80];
    const scale = parseFloat(getComputedStyle(title).fontSize) / size;
    cursor.style.left = letter.offsetLeft + (done ? letter.offsetWidth + end * scale : gap * scale) + "px";
    cursor.style.top = (top + (secondLine ? line : 0)) * scale + "px";
  };
  addEventListener("resize", placeCursor, { signal });
  document.fonts.ready.then(placeCursor);
  placeCursor();
  if (still) return;

  typed.forEach((l) => l.classList.add("is-waiting"));
  const timers = [];
  let ms = delay;
  typed.forEach((letter, n) => {
    timers.push(setTimeout(() => { letter.classList.remove("is-waiting"); count = n + 1; placeCursor(); }, ms));
    ms += n === 5 ? 260 : 75 + (n * 37) % 50;
  });
  timers.push(setTimeout(() => cursor.classList.add("is-blinking"), ms));
  signal.addEventListener("abort", () => timers.forEach(clearTimeout));
}
