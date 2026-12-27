import { applyQuote } from "./quote-options.js?v=11ff233-q1";
/* Moves between pages without a reload. Every page is still a normal HTML file:
   this fetches the next one, plays the transition, and swaps in its <main>.
   If anything goes wrong, the browser opens the link the ordinary way. */
import { animate, still, wait } from "./motion.js?v=11ff233-q1";
import { clearHeader, closeMenu, isOpen, markCurrentPage, releaseHeader, updateBrowserColour, updateHeader } from "./menu.js?v=11ff233-q1";
import { startPage } from "./pages.js?v=11ff233-q1";
import { onScroll } from "./scroll.js?v=11ff233-q1";

const COLOURS = { pink: "#ffc9d6", orange: "#ff9560", plum: "#43102f" };
const field = Object.assign(document.createElement("div"), { className: "field" });
const pages = new Map();
let page, shownPath = location.pathname, moving = false, saveTimer;

const main = () => document.querySelector("main");
const theme = () => main().dataset.theme;
const isPage = (a) => a.href && a.origin === location.origin && !a.target && !a.hasAttribute("download") && !a.classList.contains("one-sheet") && !a.classList.contains("skip");

function fetchPage(path) {
  if (!pages.has(path)) {
    pages.set(path, fetch(path).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.text();
    }).then((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      if (!doc.querySelector("main")) throw new Error(`${path}: no <main>`);
      return applyQuote(doc);
    }));
    pages.get(path).catch(() => pages.delete(path));
  }
  return pages.get(path);
}

/** Where a colour lives on the current page, or a flat line at the bottom of the screen. */
function boxOf(colour) {
  const box = document.querySelector(`[data-grow="${colour}"]`)?.getBoundingClientRect();
  const hidden = !box || box.top > innerHeight || box.bottom < 0;
  return hidden ? { top: innerHeight + "px", height: "0px" } : { top: box.top + "px", height: box.height + "px" };
}
const FULL = () => ({ top: "0px", height: innerHeight + "px" });

function showField(colour) {
  field.getAnimations().forEach((a) => a.cancel());
  field.style.background = COLOURS[colour];
  field.style.visibility = "visible";
  clearHeader();
}

function swap(doc, path) {
  page.leave();
  const next = document.importNode(doc.querySelector("main"), true);
  main().replaceWith(next);
  document.title = doc.title;
  document.querySelector('meta[name="description"]').content = doc.querySelector('meta[name="description"]').content;
  document.body.dataset.theme = next.dataset.theme;
  updateBrowserColour();
  shownPath = path;
  page = startPage(next);
  markCurrentPage();
}

function scrollToPlace({ y, hash, colour }) {
  const target = hash && document.getElementById(hash.slice(1));
  const block = colour && document.querySelector(`[data-grow="${colour}"]`);
  if (y === undefined && target) y = target.getBoundingClientRect().top + scrollY - 20;
  if (y === undefined && block) y = block.getBoundingClientRect().top + scrollY - (innerHeight - block.offsetHeight) / 2;
  scrollTo({ top: y ?? 0, behavior: "instant" });
  updateHeader();
  return scrollY > 0;
}

/** Land on the new page: partway down shows it ready, at the top plays its entrance. */
function arrive(place, delay) {
  const partway = scrollToPlace(place);
  if (partway) page.settle();
  else page.enter(delay);
}

async function travel(url, place) {
  const doc = await fetchPage(url.pathname);
  const from = theme(), to = doc.querySelector("main").dataset.theme;
  if (isOpen || still) {
    swap(doc, url.pathname);
    arrive(place, isOpen ? 260 : 0);
    if (isOpen) { closeMenu(); await wait(560); }
  } else if (to === "pink" && from !== "pink") {
    showField(from);
    Object.assign(field.style, FULL(), { zIndex: -1 });
    document.body.style.background = COLOURS[from];
    await animate(main(), [{ opacity: 1 }, { opacity: 0 }], 200).finished;
    field.style.zIndex = "";
    swap(doc, url.pathname);
    document.body.style.background = "";
    // Leaving a concert, land on its block; otherwise start at the top.
    arrive(place.y === undefined && !place.hash && from === "orange" ? { colour: from } : place, 300);
    await animate(field, [FULL(), boxOf(from)], 750).finished;
    await animate(field, [{ opacity: 1 }, { opacity: 0 }], 180).finished;
  } else {
    showField(to);
    animate(field, [{ opacity: 0 }, { opacity: 1 }], 120);
    await animate(field, [boxOf(to), FULL()], 750).finished;
    swap(doc, url.pathname);
    arrive(place, 0);
  }
  field.style.visibility = "hidden";
  releaseHeader();
}

async function go(url, place = {}, push = true) {
  if (moving) return;
  moving = true;
  clearTimeout(saveTimer);
  try {
    if (push) {
      await fetchPage(url.pathname);
      history.replaceState({ y: scrollY }, "");
      history.pushState({}, "", url);
    }
    await travel(url, { hash: url.hash, ...place });
    main().querySelector("h1")?.focus({ preventScroll: true });
  } catch {
    location.assign(url);
    return;
  }
  moving = false;
  // The back button may have been pressed again while the transition was playing.
  if (location.pathname !== shownPath) go(new URL(location.href), { y: history.state?.y ?? 0 }, false);
}

function moveWithinPage(url) {
  const wasOpen = isOpen;
  closeMenu();
  if (url.href !== location.href) history.pushState({}, "", url);
  const target = url.hash && document.getElementById(url.hash.slice(1));
  const top = target ? target.getBoundingClientRect().top + scrollY - 20 : 0;
  scrollTo({ top, behavior: wasOpen || still ? "instant" : "smooth" });
}

export function startNavigation() {
  document.body.append(field);
  history.scrollRestoration = "manual";
  page = startPage(main());

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || !isPage(a) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (moving) return;
    const url = new URL(a.href);
    if (url.pathname === shownPath) moveWithinPage(url);
    else go(url);
  });
  // Start fetching as soon as someone looks like they're about to click.
  for (const type of ["pointerover", "pointerdown", "focusin"]) {
    document.addEventListener(type, (e) => {
      const a = e.target.closest?.("a");
      if (a && isPage(a) && a.pathname !== shownPath) fetchPage(a.pathname).catch(() => {});
    }, { passive: true });
  }
  addEventListener("popstate", () => {
    if (moving) return;
    if (isOpen) closeMenu();
    const y = history.state?.y ?? 0;
    if (location.pathname === shownPath) scrollTo({ top: y, behavior: "instant" });
    else go(new URL(location.href), { y }, false);
  });
  onScroll(() => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { if (!moving) history.replaceState({ y: scrollY }, ""); }, 200);
  });
  return { page, arrive };
}
