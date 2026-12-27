/* Preview only: try out the concert link on the first screen. */
const root = document.documentElement;
const pick = (v) => {
  root.dataset.top = v;
  sessionStorage.top = v;
  document.querySelectorAll(".pick button").forEach((b) => b.setAttribute("aria-pressed", b.value === v));
};

export function applyTop(doc) {
  const hero = doc.querySelector('main[data-page="home"] .hero');
  if (!hero) return doc;
  const href = doc.querySelector(".next__go").getAttribute("href");
  hero.insertAdjacentHTML("beforeend", `<a class="top-1" href="${href}">Next concert<b class="serif">March 13</b><span class="link">See the concert</span></a><a class="top-3" href="${href}">Next concert: March 13</a>`);
  hero.querySelector(".hero__intro").insertAdjacentHTML("afterend", `<a class="top-2 link" href="${href}">Next concert: March 13</a>`);
  return doc;
}

export function startPicker() {
  document.body.insertAdjacentHTML("beforeend", '<div class="pick" role="group" aria-label="Options">' + [["0", "Now"], ["1", "1"], ["2", "2"], ["3", "3"]].map(([v, t]) => `<button value="${v}">${t}</button>`).join("") + "</div>");
  document.querySelector(".pick").addEventListener("click", (e) => { if (e.target.value) { pick(e.target.value); scrollTo({ top: 0, behavior: "smooth" }); } });
  pick(sessionStorage.top || "1");
}
