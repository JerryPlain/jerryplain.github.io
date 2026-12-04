// The little record beside the visitor globe (_includes/song_player.liquid).
// A click plays the song's 30-second Apple Music preview, fading the volume
// in; another click fades it out and stops the record where it is, and the
// next click picks it up there. While it plays the record spins, the bars
// move, the ring fills with the preview and a stardust glint now and then
// drifts up from the record. When the preview ends, the title glows once, as
// an invitation to the full song. If the preview cannot load, the player
// stays hidden.
(function () {
  "use strict";

  var root = document.querySelector(".pg-player");
  if (!root) return;
  var audio = root.querySelector(".pg-player__audio");
  var disc = root.querySelector(".pg-player__disc");
  var progress = root.querySelector(".pg-player__progress");
  var sky = root.querySelector(".pg-player__sky");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VOLUME = 0.6;
  var fade = 0;
  var ringRaf = 0;
  var glints = 0;

  if (!audio || !audio.canPlayType("audio/mp4")) return;
  root.hidden = false;
  audio.addEventListener("error", function () {
    stop(true);
    root.hidden = true;
  });

  function ramp(to, ms, done) {
    cancelAnimationFrame(fade);
    var from = audio.volume;
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      audio.volume = from + (to - from) * (1 - Math.pow(1 - k, 2));
      if (k < 1) fade = requestAnimationFrame(step);
      else if (done) done();
    })(t0);
  }

  function ring() {
    progress.style.strokeDashoffset = String(100 - (100 * audio.currentTime) / (audio.duration || 30));
    if (!audio.paused) ringRaf = requestAnimationFrame(ring);
  }

  function glint() {
    if (reduced || !root.classList.contains("is-playing")) return;
    var g = document.createElement("i");
    g.className = "pg-player__glint";
    g.style.setProperty("--dx", (Math.random() * 28 - 14).toFixed(1) + "px");
    g.style.setProperty("--s", (8 + Math.random() * 7).toFixed(1) + "px");
    g.style.setProperty("--r", (Math.random() * 60 - 30).toFixed(0) + "deg");
    g.addEventListener("animationend", function () {
      g.remove();
    });
    sky.appendChild(g);
  }

  function ui(on) {
    root.classList.toggle("is-playing", on);
    if (on) root.classList.add("is-started");
    disc.setAttribute("aria-pressed", on ? "true" : "false");
    clearInterval(glints);
    cancelAnimationFrame(ringRaf);
    if (on) {
      glint();
      glints = setInterval(glint, 1900);
      ringRaf = requestAnimationFrame(ring);
    }
  }

  function play() {
    root.classList.remove("is-ended");
    audio.volume = 0;
    var p = audio.play();
    if (p && p.catch)
      p.catch(function () {
        stop(true);
      });
    ui(true);
    ramp(VOLUME, 1400);
  }

  function stop(now) {
    ui(false);
    if (now) {
      audio.pause();
      return;
    }
    ramp(0, 500, function () {
      audio.pause();
    });
  }

  disc.addEventListener("click", function () {
    if (root.classList.contains("is-playing")) stop(false);
    else play();
  });

  audio.addEventListener("ended", function () {
    stop(true);
    root.classList.add("is-ended");
    progress.style.strokeDashoffset = "0";
    setTimeout(function () {
      audio.currentTime = 0;
      root.classList.remove("is-started");
      progress.style.strokeDashoffset = "100";
    }, 1600);
  });
})();
