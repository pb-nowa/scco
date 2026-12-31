/* Recordings on Home. The line under each song is a string: it vibrates with the music, wider when it is louder.
   The thick part shows how far the song has played, and dragging along it moves through the song.
   The loudness is worked out beforehand and kept in data-levels, ten digits a second. */
import { everyFrame, still } from "./motion.js?v=6092a56";

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A string of width w, held at both ends and vibrating `height` either way. Drawn from the left as far as `end`. */
function stringPath(w, end, height, t) {
  if (height < 0.2) return `M0 0H${end}`;
  const waves = Math.max(5, Math.round(w / 95));
  let d = "M0 0";
  for (let x = 3; x < end; x += 3) {
    const held = Math.min(1, x / 40, (w - x) / 40), swell = 0.7 + 0.3 * Math.sin(x / 71 - t * 4);
    d += `L${x} ${(height * held * swell * Math.sin(Math.PI * waves * x / w) * Math.cos(t * 19)).toFixed(1)}`;
  }
  return end < w ? d : `${d}L${w} 0`;
}

function setUpSong(song, signal, playing) {
  const audio = song.querySelector("audio"), button = song.querySelector(".listen__play"), seek = song.querySelector(".listen__seek");
  const [line, played] = song.querySelectorAll(".listen__string path"), time = song.querySelector(".listen__time");
  const title = song.querySelector(".listen__name").textContent, length = time.textContent;
  const total = () => Number.isFinite(audio.duration) ? audio.duration : 0;
  const levels = audio.dataset.levels ?? "";
  let height = 0, dragging = false;

  const draw = (t = 0, dt = 0) => {
    const w = seek.clientWidth, done = total() ? audio.currentTime / total() : 0, end = done * w;
    const loud = (levels[Math.floor(audio.currentTime * 10)] ?? 5) / 9;
    const full = still || audio.paused || dragging ? 0 : (0.08 + 0.92 * loud) * Math.min(15, 11 + w / 300);
    // Jumps up with a new note, settles more slowly, like a real string
    height += (full - height) * Math.min(1, dt * (full > height ? 22 : 7));
    line.setAttribute("d", stringPath(w, w, height, t));
    played.setAttribute("d", end > 1 ? stringPath(w, end, height, t) : "");
  };
  const tell = () => {
    const at = clock(audio.currentTime);
    if (!dragging && total()) seek.value = audio.currentTime / total() * 100;
    seek.setAttribute("aria-valuetext", `${at} of ${length}`);
    time.textContent = audio.currentTime > 0 ? `${at} / ${length}` : length;
  };
  const show = () => {
    const on = !audio.paused;
    song.classList.toggle("is-playing", on);
    button.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${title}`);
  };
  const play = async () => {
    if (playing.now !== audio) playing.now?.pause();
    playing.now = audio;
    try { await audio.play(); } catch (error) {
      // Pressing pause before it has loaded also lands here, and isn't a problem
      if (error.name !== "AbortError") time.textContent = "Couldn’t play this";
    }
  };
  const jump = () => { if (total()) audio.currentTime = seek.value / 100 * total(); draw(); tell(); };

  const on = (el, names, run) => names.split(" ").forEach((name) => el.addEventListener(name, run, { signal }));
  on(button, "click", () => { if (audio.paused) play(); else audio.pause(); });
  on(audio, "play pause", show);
  on(audio, "waiting", () => song.classList.add("is-loading"));
  on(audio, "playing pause error", () => song.classList.remove("is-loading"));
  on(audio, "timeupdate loadedmetadata", tell);
  on(audio, "ended", () => { audio.currentTime = 0; seek.value = 0; tell(); });
  on(seek, "pointerdown", () => { dragging = true; });
  on(seek, "pointerup pointercancel change", () => { dragging = false; });
  on(seek, "input", jump);
  signal.addEventListener("abort", () => audio.pause());
  audio.controls = false;
  draw();
  return draw;
}

/** Wire up the songs. Returns a function that stops them. */
export function startListen(main, signal) {
  const playing = { now: null };
  const strings = [...main.querySelectorAll(".listen__song")].map((song) => setUpSong(song, signal, playing));
  const resized = new ResizeObserver(() => strings.forEach((draw) => draw()));
  resized.observe(main.querySelector(".listen__list"));
  const stop = everyFrame((t, dt) => { if (playing.now) strings.forEach((draw) => draw(t, dt)); });
  return () => { stop(); resized.disconnect(); };
}
