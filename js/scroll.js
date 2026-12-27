/* The only scroll listener on the site. Add scroll behaviour with onScroll(). */
const listeners = new Set();
let turned = scrollY, down = false;
export let lastScroll = 0; // when the page last moved, in milliseconds

export function onScroll(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

addEventListener("scroll", () => {
  const y = Math.max(0, scrollY);
  lastScroll = performance.now();
  // Ignore tiny wobbles when working out the direction.
  if (Math.abs(y - turned) >= 6) { down = y > turned; turned = y; }
  listeners.forEach((listener) => listener(y, down));
}, { passive: true });
