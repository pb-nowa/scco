/* What each page does once it is on screen. */
import { animate, everyFrame, isWide, rise, still, unit, RISE } from "./motion.js?v=633fbf6";
import { onScroll } from "./scroll.js?v=633fbf6";
import { addLinkStrings } from "./strings.js?v=633fbf6";
import { Staff } from "./staff.js?v=633fbf6";
import { typeOut } from "./typing.js?v=633fbf6";
import { startListen } from "./listen.js?v=633fbf6";
import { addOneSheets } from "./one-sheets.js?v=633fbf6";
import { startQuotes } from "./quotes.js?v=633fbf6";
import { penScribble, penUnderline, startRing } from "./ring.js?v=633fbf6";
import { updateNextConcert } from "./next-concert.js?v=633fbf6";
import { startBand } from "./band.js?v=633fbf6";
import { startForm } from "./form.js?v=633fbf6";
import { staffPaths, topIn } from "./staff-paths.js?v=633fbf6";

let videoTime = 0; // carry on where the video left off when someone comes back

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

/** The group photo drifts gently as the page scrolls. */
function driftPhoto(main) {
  const photo = main.querySelector(".plays__photo");
  const drift = (y) => {
    if (still) return;
    const n = isWide() ? Math.max(-1, Math.min(1, (y + innerHeight / 2 - topIn(main, ".plays") - 420 * unit()) / (700 * unit()))) : 0;
    photo.style.transform = `translateY(${34 * n * unit()}px)`;
  };
  drift(scrollY);
  return onScroll(drift);
}

/** Do something once, when someone scrolls to a box. On tall screens the box may be
    in view from the start, so being visible isn't enough. */
function onReaching(box, play) {
  const stop = onScroll((y) => {
    if (y < 40 || box.getBoundingClientRect().top > innerHeight * 0.74) return;
    stop();
    play();
  });
  return stop;
}

/** Lines of type that wait to slide up until someone scrolls to them. */
function riseOnScroll(box) {
  if (still) return () => {};
  const lines = box.querySelectorAll(".rise__in");
  lines.forEach((line) => { line.style.transform = "translateY(115%)"; });
  return onReaching(box, () => {
    lines.forEach((line) => { line.style.transform = ""; });
    rise(box);
  });
}

function underlineOnScroll(words) {
  const pen = penUnderline(words);
  if (still) pen.draw();
  const stop = still ? () => {} : onReaching(words, pen.draw);
  return () => { stop(); pen.stop(); };
}

/** One pen writes all the notes, so each waits for the one before it. */
function scribbleOnScroll(main) {
  let writing = Promise.resolve();
  const stops = [...main.querySelectorAll(".scribble")].map((note) => {
    const pen = penScribble(note);
    if (still) return pen.draw();
    return onReaching(note, () => { writing = writing.then(pen.draw); });
  });
  return () => { if (!still) stops.forEach((stop) => stop()); };
}

/** The rows the band sits in, drawn as someone scrolls to them. */
function drawSeats(chart) {
  const pens = [...chart.querySelectorAll(".band__arcs")].map((arcs) => penScribble(arcs, isWide() ? 0.7 : 1.2));
  const draw = () => pens.forEach((pen) => pen.draw());
  if (!still) return onReaching(chart, draw);
  draw();
  return () => {};
}

/** Wire up a page. Returns { staff, enter, settle, leave }. */
export function startPage(main) {
  const stop = new AbortController(), cleanup = [() => stop.abort()];
  const name = main.dataset.page;
  if (name === "home") updateNextConcert(main);
  addLinkStrings(main);
  // Photos the browser already has shouldn't fade in again
  main.querySelectorAll(".photo img").forEach((img) => { if (img.complete && img.naturalWidth) img.classList.add("is-loaded"); });
  main.querySelector(".colophon__year").textContent = new Date().getFullYear();

  const measure = staffPaths[name];
  const form = name === "contact" && startForm(main, stop.signal);
  if (name === "about") cleanup.push(driftPhoto(main), riseOnScroll(main.querySelector(".story__still")), underlineOnScroll(main.querySelector(".story__mark")), startQuotes(main), drawSeats(main.querySelector(".band__chart")));
  if (name === "about") startBand(main, stop.signal);
  const staff = measure && new Staff(main.querySelector(".staff"), () => measure(main));
  const goal = () => Math.max(scrollY + innerHeight * 0.84, staff.least ?? 0);
  if (staff) {
    const watcher = new ResizeObserver(() => staff.build());
    watcher.observe(main);
    cleanup.push(() => watcher.disconnect());
    let paused = true;
    cleanup.push(everyFrame((t, dt) => { if (!paused) staff.draw(goal(), dt); }));
    staff.play = () => { paused = false; };
  }

  if (name === "concert") {
    cleanup.push(scribbleOnScroll(main));
    const add = main.querySelector(".concert__add"), row = add.closest(".concert__do");
    add.addEventListener("click", () => {
      row.classList.add("is-open");
      row.querySelector(".concert__calendar").focus({ preventScroll: true });
      rise(row);
    });
  }

  if (name === "home") {
    const box = startVideo(main, stop.signal);
    // Desktop only: phones scroll separately from scripts, so moving the video there looks shaky.
    const drift = (y) => { box.style.transform = isWide() && !still ? `translateY(${Math.min(24 * unit(), y * 0.03)}px)` : ""; };
    cleanup.push(onScroll(drift));
    drift(scrollY);
    cleanup.push(startListen(main, stop.signal), startQuotes(main), startRing(main.querySelector(".next__go")));
    addOneSheets(main, { touched: () => { staff.shake = 0.6; }, closed: () => { staff.shake = 0.8; } });
  }

  return {
    staff,
    /** Show the staff as if the visitor had already scrolled here. */
    settle() { staff?.draw(goal(), 0, true); staff?.play(); },
    /** Play the page's entrance. */
    enter(delay = 0) {
      const heading = main.querySelector("h1");
      const title = main.querySelector("[data-typed]");
      rise(["home", "concert", "lost"].includes(name) ? main : heading, delay + 60);
      if (title) typeOut(title, delay + 320, stop.signal);
      if (form) form.enter(delay);
      setTimeout(() => staff?.play(), still ? 0 : delay);
      if (name === "home") {
        const thenClear = (animation) => { animation.onfinish = () => animation.cancel(); };
        thenClear(animate(main.querySelector(".hero__video"), [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], 900, delay + 100));
        thenClear(animate(main.querySelector(".hero__next"), [{ transform: "translateY(-120%)" }, { transform: "none" }], 700, delay + 600, RISE));
      }
    },
    leave() { cleanup.forEach((f) => f()); },
  };
}
