(function (html) {
  var SETS = { now: ["#ffc9d6", "#43102f", "#ff9560"], b: ["#ff9d6b", "#43102f", "#ffc3d3"], d: ["#bcdcf0", "#3d1420", "#ff9560"], g: ["#f8bcc8", "#1c1758", "#ff9a76"], h: ["#f8bcc8", "#1c1758", "#c0adf4"], i: ["#c0adf4", "#1c1758", "#ffa9bd"], j: ["#ff70ae", "#35061f", "#ff5a2b"], k: ["#faeff1", "#4a2039", "#f9d2c0"], l: ["#ff9dbd", "#3d0b2b", "#ff7c40"], m: ["#ff6a42", "#35061f", "#ffa3cc"], n: ["#ff7db6", "#1c0f4d", "#b8a0ff"], p: ["#aa8dff", "#190b3b", "#ff7446"] };
  var BOLD = ["now", "j", "l", "m", "n", "p"], all = false;
  var asked = new URLSearchParams(location.search).get("c"), now = "now";
  try { now = asked || sessionStorage.sccoColour || "now"; } catch (e) {}
  if (!SETS[now]) now = "now";
  // ?all shows every option; otherwise only the bold ones
  try { if (/[?&]all/.test(location.search)) sessionStorage.sccoAll = "1"; all = sessionStorage.sccoAll === "1"; } catch (e) {}
  if (!all && !asked && BOLD.indexOf(now) < 0) now = "now";
  html.dataset.c = now;
  function media() {
    var set = /^[ghi]$/.test(now) ? "e" : /^[bdjklmnp]$/.test(now) ? now : "";
    document.querySelectorAll(".photo img, .photo source, .photo video source").forEach(function (el) {
      var key = el.tagName === "SOURCE" && el.closest("picture") ? "srcset" : "src";
      if (!el.dataset.was) el.dataset.was = el.getAttribute(key);
      if (el.dataset.was.indexOf("one-sheet") > -1) return;
      var file = el.dataset.was.split("/").pop(), to = !set ? el.dataset.was : "/scco/colors/img/" + set + "/" + (/mp4/.test(file) ? "video.mp4" : file);
      if (el.getAttribute(key) === to) return;
      el.setAttribute(key, to);
      var video = el.parentElement;
      if (video.tagName === "VIDEO" && el === video.lastElementChild) { video.load(); video.play().catch(function () {}); }
    });
  }
  function choose(name) {
    now = name;
    html.dataset.c = name;
    try { sessionStorage.sccoColour = name; } catch (e) {}
    document.querySelectorAll(".swatches button").forEach(function (b) { b.setAttribute("aria-pressed", b.value === name); });
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
    media();
  }
  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.createElement("div");
    bar.className = "swatches"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Colour options");
    (all ? Object.keys(SETS) : BOLD).forEach(function (name) {
      var s = SETS[name], b = document.createElement("button");
      b.type = "button"; b.value = name;
      b.innerHTML = '<i style="background:linear-gradient(90deg,' + s[0] + " 45%," + s[1] + " 45% 70%," + s[2] + ' 70%)"></i>' + (name === "now" ? "Now" : name.toUpperCase());
      b.addEventListener("click", function () { choose(name); });
      bar.append(b);
    });
    document.body.append(bar);
    choose(now);
    new MutationObserver(media).observe(document.body, { childList: true });
  });
})(document.documentElement);
