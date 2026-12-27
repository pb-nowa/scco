/* Header and full-screen menu. */
import { animate, everyFrame, rise, still, RISE } from "./motion.js";
import { onScroll } from "./scroll.js";
import { addString } from "./strings.js";

const html = document.documentElement;
const header = document.querySelector(".header");
const button = document.querySelector(".header__button");
const menu = document.querySelector(".menu");
const dot = document.querySelector(".menu__dot");
const items = [...document.querySelectorAll(".menu__item")];
const strings = items.map((item) => addString(item, { force: 7, swing: 1.6 }));

const COLOURS = { pink: "#ffc9d6", orange: "#ff9560", plum: "#43102f" };

export let isOpen = false;
let held = false;
let dotY = 0, dotGoal = 0;

const bottomOf = (item) => item.parentElement.offsetTop + item.offsetHeight;
const currentItem = () => items.find((a) => new URL(a.href).pathname === location.pathname) ?? items[0];
const aim = (item) => { dotGoal = bottomOf(item); };

export function markCurrentPage() {
  items.forEach((a) => a.removeAttribute("aria-current"));
  currentItem().setAttribute("aria-current", "page");
}

/** Colour the phone's own bars (around the Dynamic Island) to match what is on screen. */
export function updateBrowserColour() {
  const theme = isOpen ? "plum" : document.body.dataset.theme;
  document.querySelector('meta[name="theme-color"]').content = COLOURS[theme];
  nudge();
}

/* iPhone Safari only looks for a new colour when the page scrolls, so scroll one pixel and back. */
const isTouch = matchMedia("(hover: none)").matches;
let nudging = false;
function nudge() {
  if (!isTouch || nudging) return;
  nudging = true;
  setTimeout(() => {
    const step = scrollY >= 1 ? -1 : 1, before = scrollY;
    scrollBy({ top: step, behavior: "instant" });
    setTimeout(() => {
      // Only undo our own pixel: the page may have moved on, or been too short to scroll.
      if (Math.abs(scrollY - before - step) < 0.5) scrollBy({ top: -step, behavior: "instant" });
      nudging = false;
    }, 50);
  }, 30);
}

/** On the home page, the header only shows "SCCO" once the big name has scrolled away. */
export function updateHeader(y = scrollY, down = false) {
  const home = document.querySelector("main").dataset.page === "home";
  header.classList.toggle("is-nameless", home && y < innerHeight * 0.5);
  if (held) return;
  header.classList.toggle("is-top", y < 60);
  header.classList.toggle("is-away", down && y > 120);
}

/** Let a transition's colour show behind the header while it plays. */
export function clearHeader() {
  held = true;
  header.classList.add("is-top");
  header.classList.remove("is-away");
}
export function releaseHeader() {
  held = false;
  updateHeader();
  updateBrowserColour();
}

export function openMenu() {
  if (isOpen) return;
  isOpen = true;
  html.classList.add("menu-open");
  updateBrowserColour();
  button.setAttribute("aria-expanded", "true");
  button.setAttribute("aria-label", "Close menu");
  document.querySelector("main").inert = true;
  document.body.style.overflow = "hidden";
  menu.style.visibility = "visible";
  dotY = dotGoal = bottomOf(currentItem());
  animate(menu, [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], 650);
  strings.forEach((s, i) => animate(s.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 750, 280 + i * 70, RISE));
  rise(menu, 380);
  animate(dot, [{ opacity: 0 }, { opacity: 1 }], 200, 900);
}

export function closeMenu() {
  if (!isOpen) return;
  isOpen = false;
  html.classList.remove("menu-open");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", "Open menu");
  document.querySelector("main").inert = false;
  document.body.style.overflow = "";
  updateHeader();
  updateBrowserColour();
  animate(menu, [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], 550).onfinish = () => {
    if (!isOpen) menu.style.visibility = "";
  };
}

export function startMenu() {
  button.addEventListener("click", () => isOpen ? closeMenu() : openMenu());
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) { closeMenu(); button.focus(); }
  });
  items.forEach((item) => {
    item.addEventListener("pointerenter", () => aim(item));
    item.addEventListener("focus", () => aim(item));
    item.addEventListener("pointerleave", () => aim(currentItem()));
  });
  addEventListener("resize", () => aim(currentItem()));
  everyFrame((t, dt) => {
    if (menu.style.visibility !== "visible") return;
    dotY += (dotGoal - dotY) * (still ? 1 : Math.min(1, dt * 11));
    dot.style.transform = `translateY(${dotY.toFixed(1)}px)`;
  });
  onScroll(updateHeader);
  markCurrentPage();
  updateHeader();
  updateBrowserColour();
}
