/* Where the staff runs on each page, measured from what is actually on the page.
   `least` is how far down it is always drawn, so the first stretch is never cut short.
   Numbers are in design pixels: 1440 wide on desktop, 390 on phones. */
import { inset, isWide, unit } from "./motion.js?v=2a4d33d";

export const topIn = (main, selector) => main.querySelector(selector).getBoundingClientRect().top - main.getBoundingClientRect().top;
const edge = (main, selector) => parseFloat(getComputedStyle(main.querySelector(selector)).paddingLeft);

/** The level stretch across the top. Evenly spaced points keep the corner after it round. */
const flat = (width, y, u) => {
  const end = width - 290 * u, count = Math.round(end / (260 * u));
  return Array.from({ length: count + 1 }, (_, i) => [-20 + (end + 20) * i / count, y]);
};

function homeStaff(main) {
  const u = unit(), width = main.clientWidth - inset();
  const next = topIn(main, ".next"), list = topIn(main, ".past__list"), left = edge(main, ".past__title");
  if (isWide()) {
    const y = next - 64 * u, right = width - 64 * u, top = list + 70 * u;
    return {
      u, left, top, row: 80 * u, dotY: y + 268 * u, least: y + 70 * u,
      points: [...flat(width, y, u), [width - 150 * u, y + 18 * u], [width - 78 * u, y + 108 * u], [right, y + 268 * u], [right, top - 240 * u], [right, top - 60 * u]],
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
  const u = unit(), width = main.clientWidth - inset(), top = topIn(main, ".program__list"), left = edge(main, ".program__title");
  if (isWide()) {
    const x = (n) => width - (1440 - n) * u, p = (n, y) => [x(n), y * u];
    return { u, left, top, row: 122 * u, dotY: 330 * u, points: [p(640, -40), p(700, 20), p(860, 64), p(1100, 60), p(1300, 90), p(1376, 240), p(1376, 420), p(1376, 600), [x(1376), top - 44 * u]] };
  }
  const p = (x, y) => [x * u, y * u];
  return { u, left, top, row: 118 * u, dotY: 246 * u, points: [p(300, -30), p(222, -4), p(166, 28), p(160, 68), p(216, 92), p(318, 110), p(358, 250), p(358, 480), p(358, 660), [358 * u, top - 44 * u]] };
}

function aboutStaff(main) {
  const u = unit(), width = main.clientWidth - inset();
  const story = topIn(main, ".story"), list = topIn(main, ".plays__list"), left = edge(main, ".plays");
  if (isWide()) {
    const y = story - 78 * u, right = width - 64 * u, top = list + 88 * u;
    return {
      u, left, top, row: 110 * u, dotY: y + 230 * u, least: y + 70 * u,
      points: [...flat(width, y, u), [width - 150 * u, y + 30 * u], [width - 74 * u, y + 130 * u], [right, y + 280 * u], [right, (y + 280 * u + top - 60 * u) / 2], [right, top - 60 * u]],
    };
  }
  const photo = topIn(main, ".about__photo"), top = list + 57 * u;
  const p = (x, y) => [x * u, y];
  return {
    u, left, top, row: 70 * u, dotY: story + 74 * u,
    points: [p(44, photo - 4 * u), p(44, photo + 64 * u), p(44, photo + 164 * u), p(56, story - 6 * u), p(130, story + 40 * u), p(250, story + 46 * u), p(330, story + 74 * u), p(358, story + 174 * u), p(358, (story + top) / 2 + 52 * u), p(358, top - 70 * u)],
  };
}

/** Page not found: the staff loops round, looking for its place. */
function lostStaff(main) {
  const u = unit(), width = main.clientWidth - inset(), top = topIn(main, ".colophon") - (isWide() ? 92 : 78) * u;
  const x = (n) => width - ((isWide() ? 1440 : 390) - n) * u, p = (n, y) => [x(n), y * u];
  const points = isWide()
    ? [p(1236, -40), p(1250, 130), p(1190, 310), p(1050, 370), p(940, 270), p(980, 140), p(1130, 100), p(1290, 190), p(1368, 370), [x(1376), top - 60 * u]]
    : [p(262, -30), p(272, 80), p(226, 170), p(140, 184), p(86, 122), p(122, 62), p(210, 60), p(306, 120), p(352, 232), p(358, 380), [x(358), top - 40 * u]];
  const row = (isWide() ? 13 : 8) * u;
  return { u, left: -20, top, row, dotY: (isWide() ? 480 : 340) * u, least: top + 5 * row, points };
}

export const staffPaths = { home: homeStaff, concert: concertStaff, about: aboutStaff, lost: lostStaff };
