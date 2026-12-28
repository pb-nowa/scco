/* The contact form: checks it, sends it without leaving the page, says thank you. */
import { animate, rise, still, RISE } from "./motion.js?v=c65ac00-icons3";
import { addString } from "./strings.js?v=c65ac00-icons3";

export function startForm(main, signal) {
  const form = main.querySelector(".form"), thanks = main.querySelector(".thanks"), error = main.querySelector(".form__error"), dot = main.querySelector(".form__dot");
  const rows = [...main.querySelectorAll(".field-row")];
  const strings = rows.map((row) => addString(row, { force: 8 }));
  form.noValidate = true; // we show our own messages, in the site's voice

  let current = 0;
  const moveDot = () => { dot.style.top = rows[current].offsetTop + rows[current].offsetHeight + "px"; };
  rows.forEach((row, i) => row.querySelector("input").addEventListener("focus", () => {
    current = i;
    strings[i].pluck();
    moveDot();
  }));
  const watcher = new ResizeObserver(moveDot);
  watcher.observe(form);
  signal.addEventListener("abort", () => watcher.disconnect());

  form.addEventListener("input", () => { error.textContent = ""; });

  function sayThanks() {
    strings.forEach((s, i) => animate(s.path, [{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], 700, i * 70));
    animate(form, [{ opacity: 1 }, { opacity: 0 }], 350, 350).onfinish = () => {
      thanks.parentElement.style.minHeight = form.offsetHeight + "px";
      form.hidden = true;
      thanks.hidden = false;
      rise(thanks);
      thanks.focus({ preventScroll: true });
      if (thanks.getBoundingClientRect().top < 70) scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.classList.contains("is-sending")) return;
    const wrong = [...form.querySelectorAll("[required]")].find((input) => !input.value.trim() || !input.checkValidity());
    form.querySelectorAll("[required]").forEach((input) => input.toggleAttribute("aria-invalid", input === wrong));
    if (wrong) {
      error.textContent = wrong.name === "name" ? "We need your name." : "We need an email we can reply to.";
      wrong.focus();
      return;
    }
    error.textContent = "";
    form.classList.add("is-sending");
    try {
      if (!form.hasAttribute("data-preview")) {
        const reply = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)) });
        if (!reply.ok) throw new Error(reply.status);
      }
      sayThanks();
    } catch {
      error.textContent = "That didn’t send. Please try again in a minute.";
    }
    form.classList.remove("is-sending");
  });

  return {
    enter(delay) {
      strings.forEach((s, i) => animate(s.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 750, delay + 260 + i * 80, RISE));
      animate(dot, [{ opacity: 0 }, { opacity: 1 }], 250, delay + 850);
    },
  };
}
