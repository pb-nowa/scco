/* Drag something downwards with a finger. Used to put a one-sheet away. */

/** `can(event)` says whether a drag may start, `move(distance)` follows the finger,
    and `end(distance, thrown)` runs when it lifts. `thrown` is true after a quick flick. */
export function swipeDown(el, { can, move, end }) {
  let start = null, dragging = false, distance = 0, trail = [];

  const finish = (thrown) => {
    if (dragging) end(distance, thrown);
    start = null;
    dragging = false;
  };

  el.addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) { finish(false); return; }
    start = can(e) ? e.touches[0] : null;
    distance = 0;
    trail = [{ y: 0, at: e.timeStamp }];
  }, { passive: true });

  el.addEventListener("touchmove", (e) => {
    if (!start) return;
    const x = e.touches[0].clientX - start.clientX, y = e.touches[0].clientY - start.clientY;
    if (!dragging) {
      if (y < 0 || Math.abs(x) > Math.abs(y)) { if (Math.hypot(x, y) > 8) start = null; return; }
      if (e.cancelable) e.preventDefault(); // before the phone decides to scroll instead
      if (y < 8) return;
      dragging = true;
    }
    if (e.cancelable) e.preventDefault();
    distance = Math.max(0, y - 8);
    trail.push({ y, at: e.timeStamp });
    move(distance);
  }, { passive: false });

  el.addEventListener("touchend", (e) => {
    // How far it went in the last tenth of a second
    const recent = trail.filter((point) => e.timeStamp - point.at < 100);
    finish(recent.length > 1 && recent.at(-1).y - recent[0].y > 30);
  });
  el.addEventListener("touchcancel", () => { distance = 0; finish(false); });
}
