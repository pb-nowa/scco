/* "Meet the band": pointing at a name, tapping it or tabbing to it opens that player's card. */
export function startBand(main, signal) {
  const chart = main.querySelector(".band__chart"), people = [...chart.querySelectorAll(".band__person")];
  let open = null, pointer = "";

  const show = (person) => {
    if (person === open) return;
    if (open) {
      open.classList.remove("is-open");
      open.querySelector("button").setAttribute("aria-expanded", "false");
    }
    open = person;
    if (!person) return;
    const card = person.querySelector(".band__card");
    // Below the name if there's no room above it (the header takes some too), unless there's even less below
    const { top, bottom } = person.getBoundingClientRect(), above = top - 70;
    card.classList.toggle("is-below", above < card.offsetHeight && innerHeight - bottom > above);
    person.classList.add("is-open");
    person.querySelector("button").setAttribute("aria-expanded", "true");
  };

  people.forEach((person) => {
    const name = person.querySelector("button");
    name.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(person); });
    name.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(null); });
    name.addEventListener("pointerdown", (e) => { pointer = e.pointerType; });
    name.addEventListener("click", () => { if (pointer !== "mouse") show(open === person ? null : person); });
    name.addEventListener("focus", () => { if (name.matches(":focus-visible")) { pointer = ""; show(person); } });
    name.addEventListener("blur", () => show(null));
  });
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest?.(".band__name")) show(null); }, { signal });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") show(null); }, { signal });
}
