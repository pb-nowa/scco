(function (html) {
  var SETS = { now: ["#ffc9d6", "#43102f", "#ff9560"], d: ["#bcdcf0", "#3d1420", "#ff9560"], g: ["#f8bcc8", "#1c1758", "#ff9a76"], i: ["#c0adf4", "#1c1758", "#ffa9bd"], j: ["#ff70ae", "#35061f", "#ff5a2b"], q: ["#ffe8da", "#5c1040", "#ffb0c6"], r: ["#ffe1e8", "#5c1040", "#ffa78c"], l: ["#ff9dbd", "#3d0b2b", "#ff7c40"], n: ["#ff7db6", "#1c0f4d", "#b8a0ff"], p: ["#aa8dff", "#190b3b", "#ff7446"] };
  var ORDER = ["now", "q", "r", "g", "i", "d", "l", "j", "n", "p"]; // quiet to bold
  var asked = new URLSearchParams(location.search).get("c"), now = "now";
  try { now = asked || sessionStorage.sccoColour || "now"; } catch (e) {}
  if (!SETS[now]) now = "now";
  var look = "medium", last = "plum"; // last: the group photo that closes the home page
  try { look = new URLSearchParams(location.search).get("p") || sessionStorage.sccoTint || "medium"; } catch (e) {}
  if (["slight", "medium", "more"].indexOf(look) < 0) look = "medium";
  try { last = new URLSearchParams(location.search).get("last") || sessionStorage.sccoLast || "plum"; sessionStorage.sccoLast = last; } catch (e) {}
  html.dataset.last = last;
  html.dataset.c = now;
  html.dataset.p = look;
  function media() {
    var set = /^[ghi]$/.test(now) ? "e" : /^[bdjlnpqr]$/.test(now) ? now : "";
    document.querySelectorAll(".photo img, .photo source, .photo video source").forEach(function (el) {
      var key = el.tagName === "SOURCE" && el.closest("picture") ? "srcset" : "src";
      if (!el.dataset.was) el.dataset.was = el.getAttribute(key);
      if (el.dataset.was.indexOf("one-sheet") > -1) return;
      var file = el.dataset.was.split("/").pop(), from = last === "plum" && /hard-hats/.test(file) ? set : "color"; // real photos; the tint is CSS
      var to = !from ? el.dataset.was : "/scco/colors/img/" + from + "/" + (/mp4/.test(file) ? "video.mp4" : file);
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
    document.querySelectorAll(".swatches button[value]").forEach(function (b) { b.setAttribute("aria-pressed", b.value === name); });
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
    media();
  }
  function photos(name) {
    look = name;
    html.dataset.p = name;
    try { sessionStorage.sccoTint = name; } catch (e) {}
    document.querySelectorAll(".swatches [data-look]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.look === name); });
    media();
  }
  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.createElement("div");
    bar.className = "swatches"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Colour options");
    ORDER.forEach(function (name) {
      var s = SETS[name], b = document.createElement("button");
      b.type = "button"; b.value = name;
      b.innerHTML = '<i style="background:linear-gradient(90deg,' + s[0] + " 45%," + s[1] + " 45% 70%," + s[2] + ' 70%)"></i>' + (name === "now" ? "Now" : name.toUpperCase());
      b.addEventListener("click", function () { choose(name); });
      bar.append(b);
    });
    var row = document.createElement("div");
    row.className = "looks"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Photos");
    row.append("Photo tint");
    [["slight", "Slight"], ["medium", "Medium"], ["more", "More"]].forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button"; b.dataset.look = l[0]; b.textContent = l[1];
      b.addEventListener("click", function () { photos(l[0]); });
      row.append(b);
    });
    bar.append(row);
    document.body.append(bar);
    choose(now);
    photos(look);
    new MutationObserver(media).observe(document.body, { childList: true });
  });
})(document.documentElement);
