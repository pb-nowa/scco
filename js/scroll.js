/* The only scroll listener on the site. Add scroll behaviour with onScroll(). */
const listeners = new Set();
let last = scrollY;

export function onScroll(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

addEventListener("scroll", () => {
  const y = Math.max(0, scrollY);
  const down = y > last;
  if (Math.abs(y - last) < 6 && y > 0) return;
  last = y;
  listeners.forEach((listener) => listener(y, down));
}, { passive: true });
