/* Preview only: three layouts for the Hello World block on the home page. */
const asked = new URLSearchParams(location.search).get("next");
if (asked) sessionStorage.next = asked;
const kind = sessionStorage.next;
const time = (text) => `<time datetime="2027-03-13T10:00-08:00">${text}</time>`;
const presents = '<p class="next__presents serif">SCCO Presents</p>';
const title = (html) => `<h2 class="next__title code" id="next-title">${html}</h2>`;
const button = '<a class="button next__button" href="/scco/concerts/hello-world/"><span class="button__fill"></span><span class="button__label">See the concert</span><span class="button__label button__label--hover" aria-hidden="true">Say hello</span></a>';
const layouts = {
  a: `${presents}${title("Hello World")}<div class="next__facts">
      <p><span class="next__fact serif">${time("March 13, 2027")}</span>Saturday, 10:00 am</p>
      <p><span class="next__fact serif">Palo Alto Art Center</span>Doors open at 9:30 am</p>${button}</div>`,
  b: `<div class="next__left">${presents}${title('Hello <span>World</span>')}</div>
      <p class="next__date serif">${time("<span>March</span> <b>13</b>")}</p>
      <div class="next__when"><p>Saturday<span class="wide">, </span><br class="phone">10:00 am<span class="wide"><br>Doors open at 9:30 am</span></p><p>Palo Alto<span class="wide"> </span><br class="phone">Art Center</p><a class="link" href="/scco/concerts/hello-world/">See the concert</a></div>`,
  e: `${presents}${title("Hello World")}<div class="next__row">
      <p class="next__big serif">${time("March 13")}</p>
      <p>Saturday, 10:00 am<br>Doors open at 9:30 am<br>Palo Alto Art Center</p>${button}</div>`,
  f: `<p class="next__presents label">SCCO Presents</p>${title("Hello World")}<div class="next__info">
      <p class="next__thin serif">${time("March 13")}</p>
      <p><span class="next__fact serif">Saturday, 10:00 am</span>Doors open at 9:30 am</p>
      <p><span class="next__fact serif">Palo Alto Art Center</span><a class="link" href="/scco/concerts/hello-world/">See the concert</a></p></div>`,
};
layouts.d = layouts.b;
layouts.g = layouts.f;
export function applyNext(doc) {
  const box = doc.querySelector(".next");
  if (box && layouts[kind]) { box.id = "next"; box.classList.add("next--" + kind); if (kind === "d") box.classList.add("next--b"); if (kind === "g") box.classList.add("next--f"); box.innerHTML = layouts[kind]; }
  return doc;
}
if (kind) {
  const bar = document.createElement("div");
  bar.innerHTML = ["now", "a", "d", "f", "g"].map((k) => `<a target="_self" href="/scco/?next=${k}#next" style="padding:12px 14px;border-radius:99px;${k === kind ? "background:#ffc9d6;color:#43102f" : ""}">${k === "now" ? "Now" : k.toUpperCase()}</a>`).join("");
  bar.style.cssText = "position:fixed;z-index:19;left:50%;bottom:22px;transform:translateX(-50%);display:flex;padding:4px;border-radius:99px;background:#43102f;color:#ffc9d6;font:600 17px/1 Familjen Grotesk,sans-serif";
  document.body.append(bar);
}
