/* Preview only: a carousel of three quotes, in three colour treatments. */
const asked = new URLSearchParams(location.search).get("quote");
if (asked) sessionStorage.quote = asked;
const kind = sessionStorage.quote, on = ["a", "b", "c"].includes(kind);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const quotes = [
  ["Wow this <span>sounds like music</span>", "Preston’s mom"],
  ["The food is <span>really good</span>", "Anonymous concert attendee"],
  ["Every seat feels <span>close to the music</span>", "First-time patron"],
];
const PAUSE = 5500;
const html = () => `
  <div class="says__bubble"><svg aria-hidden="true"><path></path></svg>
    <div class="says__stack">${quotes.map(([text], n) => `<blockquote class="says__quote serif${n ? "" : " is-on"}" ${n ? 'aria-hidden="true"' : ""}><p>${kind === "c" ? "" : "“"}${kind === "c" ? text : text.replace("</span>", "”</span>")}</p></blockquote>`).join("")}</div>
    ${kind === "c" ? '<span class="says__mark serif" aria-hidden="true">“</span>' : ""}
  </div>
  <div class="says__foot">
    <div class="says__stack says__names">${quotes.map(([, name], n) => `<p class="says__name${n ? "" : " is-on"}" ${n ? 'aria-hidden="true"' : ""}>– ${name}</p>`).join("")}</div>
    <div class="says__dots">${quotes.map(([, name], n) => `<button type="button" aria-label="Quote ${n + 1} of 3, ${name}" ${n ? "" : 'aria-current="true"'}><i></i></button>`).join("")}</div>
  </div>`;
export function applyQuote(doc) {
  const old = doc.querySelector(".quote");
  if (old && on) {
    const box = doc.createElement("section");
    box.id = "quote"; box.className = "says says--" + kind; box.setAttribute("aria-label", "What people say"); box.innerHTML = html();
    old.replaceWith(box);
  }
  return doc;
}
/* An uneven, hand-drawn speech bubble whose tail points at the speaker. */
function drawBubble(box) {
  const svg = box.querySelector("svg"), w = box.offsetWidth, h = box.offsetHeight, r = Math.min(h * 0.42, w * 0.2), t = parseFloat(getComputedStyle(box).marginBottom), k = w > 700 ? 1 : 0.55;
  const a = Math.max(w * 0.12, 54), b = a + 74 * k;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.firstChild.setAttribute("d", `M${b} ${h - 3 * k}C${w * 0.5} ${h + 5 * k} ${w * 0.7} ${h - 7 * k} ${w - r} ${h - 2 * k}C${w - r * 0.3} ${h} ${w - 2} ${h - r * 0.4} ${w - 5 * k} ${h - r}C${w - 9 * k} ${h * 0.5} ${w + 1} ${h * 0.45} ${w - 3 * k} ${r * 0.9}C${w - 6 * k} ${r * 0.25} ${w - r * 0.4} ${4 * k} ${w - r * 1.1} ${5 * k}C${w * 0.6} ${-4 * k} ${w * 0.4} ${9 * k} ${r} ${3 * k}C${r * 0.35} 1 ${3 * k} ${r * 0.3} ${4 * k} ${r}C${8 * k} ${h * 0.5} ${-2 * k} ${h * 0.6} ${5 * k} ${h - r * 0.9}C${8 * k} ${h - r * 0.2} ${r * 0.4} ${h - 5 * k} ${a} ${h - 2 * k}C${a - 2 * k} ${h + t * 0.4} ${a - 16 * k} ${h + t * 0.62} ${a - 40 * k} ${h + t * 0.84}C${a + 6 * k} ${h + t * 0.74} ${b - 8 * k} ${h + t * 0.4} ${b} ${h - 3 * k}Z`);
}
function start() {
  const box = document.querySelector("main .says");
  if (!box || box.dataset.on) return;
  box.dataset.on = "1";
  const bubble = box.querySelector(".says__bubble"), texts = [...box.querySelectorAll(".says__quote")], names = [...box.querySelectorAll(".says__name")], dots = [...box.querySelectorAll("button")];
  new ResizeObserver(() => drawBubble(bubble)).observe(bubble);
  let now = 0, timer = 0, visible = false, held = false, chosen = calm;
  const show = (n) => {
    n = (n + 3) % 3;
    if (n === now) return;
    for (const list of [texts, names]) list.forEach((el, i) => { el.classList.toggle("was-on", i === now); el.classList.toggle("is-on", i === n); if (i === n) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", "true"); });
    dots.forEach((d, i) => { if (i === n) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    now = n;
    if (!calm) bubble.animate([{ transform: "none" }, { transform: "scale(.975) rotate(-.5deg)" }, { transform: "scale(1.008)" }, { transform: "none" }], { duration: 650, easing: "ease-in-out" });
  };
  const queue = () => { clearTimeout(timer); if (visible && !held && !chosen) timer = setTimeout(() => { if (box.isConnected) { show(now + 1); queue(); } }, PAUSE); };
  const choose = (n) => { chosen = true; clearTimeout(timer); show(n); }; // once someone takes over, it stops moving by itself
  dots.forEach((d, i) => d.addEventListener("click", () => choose(i)));
  box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; queue(); } });
  box.addEventListener("pointerleave", () => { held = false; queue(); });
  box.addEventListener("focusin", () => { held = true; queue(); });
  box.addEventListener("focusout", () => { held = false; queue(); });
  let from = null;
  bubble.addEventListener("touchstart", (e) => { from = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  bubble.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - from[0], dy = e.changedTouches[0].clientY - from[1]; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) choose(now + (dx < 0 ? 1 : -1)); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) box.classList.add("is-seen"); queue(); }, { threshold: 0.4 }).observe(box);
}
new MutationObserver(start).observe(document.body, { childList: true, subtree: true });
document.fonts.ready.then(start);
if (kind) {
  const bar = document.createElement("div");
  bar.innerHTML = ["now", "a", "b", "c"].map((k) => `<a target="_self" href="/scco/?quote=${k}#quote" style="padding:12px 14px;border-radius:99px;${k === kind ? "background:#ffc9d6;color:#43102f" : ""}">${k === "now" ? "Now" : k.toUpperCase()}</a>`).join("");
  bar.style.cssText = "position:fixed;z-index:19;left:50%;bottom:22px;transform:translateX(-50%);display:flex;padding:4px;border-radius:99px;background:#43102f;color:#ffc9d6;font:600 17px/1 Familjen Grotesk,sans-serif";
  document.body.append(bar);
}
