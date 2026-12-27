/* What each page does once it is on screen. */
import { animate, everyFrame, isWide, rise, still, unit } from "./motion.js";
import { onScroll } from "./scroll.js";
import { addLinkStrings } from "./strings.js";
import { Staff } from "./staff.js";
import { typeOut } from "./typing.js";
import { addOneSheets } from "./one-sheets.js";

let videoTime = 0; // carry on where the video left off when someone comes back

const topIn = (main, selector) => main.querySelector(selector).getBoundingClientRect().top - main.getBoundingClientRect().top;
const edge = (main, selector) => parseFloat(getComputedStyle(main.querySelector(selector)).paddingLeft);

function homeStaff(main) {
  const u = unit(), width = main.clientWidth;
  const next = topIn(main, ".next"), list = topIn(main, ".past__list"), left = edge(main, ".past__title");
  if (isWide()) {
    const y = next - 64 * u, right = width - 64 * u, top = list + 70 * u;
    return {
      u, left, top, row: 80 * u, dotY: y + 268 * u,
      points: [[-20, y], [200 * u, y], [500 * u, y], [900 * u, y], [width - 290 * u, y], [width - 150 * u, y + 18 * u], [width - 78 * u, y + 108 * u], [right, y + 268 * u], [right, top - 240 * u], [right, top - 60 * u]],
    };
  }
  const video = topIn(main, ".hero") + main.querySelector(".hero__video").offsetTop;
  const p = (x, y) => [x * u, y];
  return {
    u, left, top: list, row: 188 * u, dotY: next + 142 * u,
    points: [p(44, video - 4 * u), p(44, video + 66 * u), p(44, video + 176 * u), p(44, next - 78 * u), p(74, next + 8 * u), p(180, next + 44 * u), p(310, next + 52 * u), p(356, next + 118 * u), p(358, next + 222 * u), p(358, list - 40 * u)],
  };
}

function concertStaff(main) {
  const u = unit(), width = main.clientWidth, top = topIn(main, ".program__list"), left = edge(main, ".program__title");
  if (isWide()) {
    const x = (n) => width - (1440 - n) * u, p = (n, y) => [x(n), y * u];
    return { u, left, top, row: 110 * u, dotY: 330 * u, points: [p(640, -40), p(700, 20), p(860, 64), p(1100, 60), p(1300, 90), p(1376, 240), p(1376, 420), p(1376, 600), [x(1376), top - 44 * u]] };
  }
  const p = (x, y) => [x * u, y * u];
  return { u, left, top, row: 100 * u, dotY: 330 * u, points: [p(340, -30), p(230, 50), p(110, 120), p(190, 195), p(325, 225), p(358, 380), p(358, 560), p(358, 740), [358 * u, top - 44 * u]] };
}

function startVideo(main, signal) {
  const box = main.querySelector(".hero__video"), video = box.querySelector("video"), button = box.querySelector("button");
  let wanted = !still;
  const update = () => {
    if (wanted) video.play().catch(() => {});
    else { video.autoplay = false; video.pause(); }
    button.textContent = wanted ? "Pause video" : "Play video";
    button.classList.toggle("is-paused", !wanted);
  };
  video.muted = true;
  if (videoTime) video.currentTime = videoTime;
  video.addEventListener("timeupdate", () => { videoTime = video.currentTime; }, { signal });
  button.addEventListener("click", () => { wanted = !wanted; update(); });
  update();
  return box;
}

/** Wire up a page. Returns { staff, enter, settle, leave }. */
export function startPage(main) {
  const stop = new AbortController(), cleanup = [() => stop.abort()];
  const name = main.dataset.page;
  addLinkStrings(main);

  const measure = { home: homeStaff, concert: concertStaff }[name];
  const staff = measure && new Staff(main.querySelector(".staff"), () => measure(main));
  const goal = () => scrollY + innerHeight * 0.84;
  if (staff) {
    const watcher = new ResizeObserver(() => staff.build());
    watcher.observe(main);
    cleanup.push(() => watcher.disconnect());
    let paused = true;
    cleanup.push(everyFrame((t, dt) => { if (!paused) staff.draw(goal(), t, dt); }));
    staff.play = () => { paused = false; };
  }

  if (name === "home") {
    const box = startVideo(main, stop.signal);
    const drift = (y) => { if (!still) box.style.transform = `translateY(${isWide() ? Math.min(60 * unit(), y * 0.06) : Math.min(230 * unit(), y * 0.3)}px)`; };
    cleanup.push(onScroll(drift));
    drift(scrollY);
    addOneSheets(main, { touched: () => { staff.shake = 0.6; }, closed: () => { staff.shake = 0.8; } });
  }

  return {
    staff,
    /** Show the staff as if the visitor had already scrolled here. */
    settle() { staff?.draw(goal(), performance.now() / 1000, 0, true); staff?.play(); },
    /** Play the page's entrance. */
    enter(delay = 0) {
      const heading = main.querySelector("h1");
      const title = main.querySelector("[data-typed]");
      rise(name === "concert" ? main : heading, delay + 60);
      if (title) typeOut(title, delay + 320, stop.signal);
      setTimeout(() => staff?.play(), still ? 0 : delay);
      if (name === "home") animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, delay + 100).onfinish = (e) => e.target.cancel();
    },
    leave() { cleanup.forEach((f) => f()); },
  };
}
