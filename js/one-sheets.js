/* Click a past one-sheet to see it large. Without JavaScript the link just opens the image. */
import { animate } from "./motion.js?v=3bf54eb-n1";

const dialog = document.createElement("dialog");
dialog.className = "sheet";
dialog.setAttribute("aria-label", "One-sheet");
dialog.innerHTML = '<div class="sheet__dim"></div><img class="sheet__image" alt=""><button class="sheet__close" type="button">Close</button>';
document.body.append(dialog);
const [dim, image, close] = dialog.children;
let link = null, from = "", to = "", closing = false, onClosed = null;

function open(clicked, closed) {
  if (dialog.open) return;
  link = clicked;
  onClosed = closed;
  const small = link.querySelector("img"), box = link.getBoundingClientRect();
  const ratio = box.height / box.width;
  const width = Math.min(innerWidth * 0.92, (innerHeight - 110) / ratio);
  image.src = small.currentSrc || small.src;
  image.alt = small.alt;
  image.style.width = width + "px";
  image.style.height = width * ratio + "px";
  const large = new Image();
  large.onload = () => { if (link === clicked) image.src = large.src; };
  large.src = link.href;
  from = `translate(${box.left}px,${box.top}px) scale(${box.width / width})`;
  to = `translate(${(innerWidth - width) / 2}px,${60 + (innerHeight - 90 - width * ratio) / 2}px) scale(1)`;
  dialog.showModal();
  link.style.opacity = 0;
  animate(image, [{ transform: from }, { transform: to }], 650);
  animate(dim, [{ opacity: 0 }, { opacity: 1 }], 400);
  animate(close, [{ opacity: 0 }, { opacity: 1 }], 300, 450);
}

function shut() {
  if (!dialog.open || closing) return;
  closing = true;
  animate(dim, [{ opacity: 1 }, { opacity: 0 }], 450, 120);
  animate(close, [{ opacity: 1 }, { opacity: 0 }], 150);
  animate(image, [{ transform: to }, { transform: from }], 550).onfinish = () => {
    link.style.opacity = "";
    dialog.close();
    closing = false;
    onClosed?.();
  };
}

dialog.addEventListener("click", shut);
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
