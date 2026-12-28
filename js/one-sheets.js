/* Click a past one-sheet to see it large, then turn it over for the program.
   Without JavaScript the link just opens the image. */
import { animate, RISE } from "./motion.js?v=c65ac00-icons2";
import { holdPage } from "./scroll.js?v=c65ac00-icons2";
import { addString } from "./strings.js?v=c65ac00-icons2";

const dialog = document.createElement("dialog");
dialog.className = "sheet";
dialog.innerHTML = `<div class="sheet__dim"></div>
  <div class="sheet__card"><div class="sheet__turn"><img class="sheet__front" alt=""><div class="sheet__back"></div></div></div>
  <button class="sheet__button sheet__close" type="button"><span class="sheet__mask"><span class="sheet__words"><span>Close</span></span></span></button>
  <button class="sheet__button sheet__flip" type="button"><span class="sheet__mask"><span class="sheet__words"><span>See the program</span><span>See the poster</span></span></span></button>`;
document.body.append(dialog);
const [dim, card, close, flip] = dialog.children;
const [front, back] = card.firstElementChild.children;
const [toProgram, toPoster] = flip.querySelectorAll(".sheet__words span");
let strings = null, release = null;
let link = null, from = "", to = "", closing = false, flipped = false, onClosed = null;

function turn(value) {
  flipped = value;
  dialog.classList.toggle("is-flipped", flipped);
  back.inert = !flipped;
  front.setAttribute("aria-hidden", flipped);
}

/** The label rolls over to the other side's name, like the big buttons do. */
function label() {
  flip.classList.toggle("is-rolled", flipped);
  toProgram.setAttribute("aria-hidden", flipped);
  toPoster.setAttribute("aria-hidden", !flipped);
}

function turnOver() {
  turn(!flipped);
  label();
  strings[1].pluck();
}

/** Words slide up and underlines draw in, then leave the same way. */
function moveButtons(arriving) {
  [close, flip].forEach((button, i) => {
    const words = button.querySelector(".sheet__words"), line = strings[i].path, delay = arriving ? 380 + i * 90 : 0;
    animate(words, arriving ? [{ transform: "translateY(110%)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "translateY(-110%)" }], arriving ? 600 : 300, delay, RISE);
    animate(line, arriving ? [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }] : [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], arriving ? 750 : 350, delay, RISE);
  });
}

/** The back is made from the program listed under the concert in index.html. */
function fillBack(item) {
  const program = item.querySelector(".past__program");
  dialog.classList.toggle("has-program", Boolean(program));
  back.replaceChildren();
  if (!program) return;
  const title = Object.assign(document.createElement("p"), { className: "sheet__title serif" });
  title.append(...item.querySelector(".past__name").cloneNode(true).childNodes);
  const list = program.cloneNode(true);
  list.className = "sheet__program";
  list.hidden = false;
  back.append(title, list);
  back.scrollTop = 0;
}

function open(clicked, closed) {
  if (dialog.open) return;
  link = clicked;
  onClosed = closed;
  const small = link.querySelector("img"), box = link.getBoundingClientRect(), item = link.closest(".past__item");
  const ratio = box.height / box.width;
  const width = Math.min(innerWidth * 0.92, (innerHeight - 140) / ratio);
  front.src = small.currentSrc || small.src;
  front.alt = small.alt;
  front.style.backgroundImage = small.parentElement.style.getPropertyValue("--blur");
  dialog.setAttribute("aria-label", item.querySelector(".past__name").textContent);
  dialog.dataset.year = item.dataset.year;
  fillBack(item);
  card.style.width = width + "px";
  card.style.height = width * ratio + "px";
  card.style.setProperty("--w", width + "px");
  const large = new Image();
  large.onload = () => { if (link === clicked) front.src = large.src; };
  large.src = link.href;
  from = `translate(${box.left}px,${box.top}px) scale(${box.width / width})`;
  to = `translate(${(innerWidth - width) / 2}px,${62 + (innerHeight - 134 - width * ratio) / 2}px) scale(1)`;
  turn(false);
  label();
  dialog.showModal();
  release = holdPage(back);
  strings ??= [close, flip].map((button) => addString(button));
  // The underline is as long as the words above it
  flip.style.setProperty("--short", toPoster.offsetWidth / toProgram.offsetWidth || 1);
  link.style.opacity = 0;
  animate(card, [{ transform: from }, { transform: to }], 650);
  animate(dim, [{ opacity: 0 }, { opacity: 1 }], 400);
  moveButtons(true);
}

function shut() {
  if (!dialog.open || closing) return;
  closing = true;
  turn(false); // land on the page poster side up
  animate(dim, [{ opacity: 1 }, { opacity: 0 }], 450, 120);
  moveButtons(false);
  animate(card, [{ transform: to }, { transform: from }], 600).onfinish = () => {
    link.style.opacity = "";
    dialog.close();
    release();
    closing = false;
    onClosed?.();
  };
}

const canFlip = () => dialog.classList.contains("has-program") && !closing;
flip.addEventListener("click", () => { if (canFlip()) turnOver(); });
card.addEventListener("pointerenter", () => strings?.[1].pluck());
card.addEventListener("click", () => { if (canFlip()) turnOver(); else shut(); });
dim.addEventListener("click", shut);
close.addEventListener("click", shut);
dialog.addEventListener("cancel", (e) => { e.preventDefault(); shut(); });

export function addOneSheets(box, { touched, closed }) {
  box.querySelectorAll(".one-sheet").forEach((a) => {
    a.addEventListener("pointerenter", touched);
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      open(a, closed);
    });
  });
}
