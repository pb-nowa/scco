/* The only scroll listener on the site. Add scroll behaviour with onScroll(), hold the page still with holdPage(). */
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

/** Stop the page scrolling. Returns a function that lets it scroll again.
    `inside` is something that may still scroll if its contents are too long. */
export function holdPage(inside) {
  const root = document.documentElement;
  const block = (e) => { // some phones scroll even with overflow hidden
    const reading = inside?.contains(e.target) && inside.scrollHeight > inside.clientHeight;
    if (!reading && e.touches.length < 2 && e.cancelable) e.preventDefault();
  };
  root.classList.add("is-locked");
  addEventListener("touchmove", block, { passive: false });
  return () => {
    root.classList.remove("is-locked");
    removeEventListener("touchmove", block);
  };
}
