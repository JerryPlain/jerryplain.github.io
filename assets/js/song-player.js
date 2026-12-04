// The little record at the foot of the home page (_includes/song_player.liquid).
// It plays only on a click. With data-youtube set, the first click loads the
// YouTube player (privacy-enhanced domain, nothing before the click), and the
// song plays from data-youtube-start (its climax) to the end in a small card
// in the bottom-right corner of the window that stays while the visitor
// scrolls, until the record or the card's close button is clicked: the sound
// fades out, the card slides away and the record stops where it is; another
// click on the record picks it up there. Without YouTube, or if it cannot
// load, the 30-second Apple Music preview plays instead. While a song plays the record spins, the bars move,
// the ring follows the song and stardust glints drift up from the record;
// when the song ends the title glows once.
(function () {
  "use strict";

  var root = document.querySelector(".pg-player");
  if (!root) return;
  var disc = root.querySelector(".pg-player__disc");
  var progress = root.querySelector(".pg-player__progress");
  var sky = root.querySelector(".pg-player__sky");
  var screen = root.querySelector(".pg-player__screen");
  // the video card is pinned to the window's corner: it lives at the page
  // level, since the frosted pill would otherwise anchor it to itself
  if (screen) document.body.appendChild(screen);
  var audio = root.querySelector(".pg-player__audio");
  var ytId = root.getAttribute("data-youtube");
  var ytStart = Number(root.getAttribute("data-youtube-start")) || 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VOLUME = 0.6;
  var vol = 0;
  var fadeRaf = 0;
  var ringRaf = 0;
  var glints = 0;
  var stopping = false;
  var engine = null;

  // ---- the two engines, one interface --------------------------------------
  var preview =
    audio && audio.canPlayType("audio/mp4")
      ? {
          play: function () {
            var p = audio.play();
            if (p && p.catch)
              p.catch(function () {
                ui(false);
              });
          },
          pause: function () {
            audio.pause();
          },
          time: function () {
            return audio.currentTime;
          },
          duration: function () {
            return audio.duration || 30;
          },
          volume: function (v) {
            audio.volume = v;
          },
          rewind: function () {
            audio.currentTime = 0;
          },
        }
      : null;
  if (!ytId && !preview) return;
  root.hidden = false;
  if (audio)
    audio.addEventListener("ended", function () {
      if (engine === preview) ended();
    });

  var yt = null;
  var ytState = ytId ? "idle" : "off"; // idle, loading, ready, failed, off
  var video = {
    play: function () {
      yt.playVideo();
    },
    pause: function () {
      yt.pauseVideo();
    },
    // the ring and the times count from where the video starts
    time: function () {
      return Math.max(0, (yt.getCurrentTime() || 0) - ytStart);
    },
    duration: function () {
      return Math.max(1, (yt.getDuration() || 1) - ytStart);
    },
    volume: function (v) {
      yt.setVolume(Math.round(v * 100));
    },
    rewind: function () {
      yt.seekTo(ytStart, true);
      yt.pauseVideo();
    },
  };

  function fallBack() {
    if (ytState === "ready") return;
    ytState = "failed";
    showScreen(false);
    if (screen) screen.classList.remove("is-loading");
    if (preview) {
      engine = preview;
      start();
    } else ui(false);
  }

  function loadVideo() {
    ytState = "loading";
    var then = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (then) then();
      yt = new window.YT.Player(screen.querySelector(".pg-player__yt"), {
        host: "https://www.youtube-nocookie.com",
        videoId: ytId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          start: Math.floor(ytStart),
          controls: 0,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
        },
        events: {
          onReady: function () {
            ytState = "ready";
            engine = video;
            start();
          },
          onStateChange: function (e) {
            var S = window.YT.PlayerState;
            if (e.data === S.ENDED) ended();
            // a tap inside the video itself plays or pauses it too
            else if (e.data === S.PLAYING && !root.classList.contains("is-playing")) ui(true);
            else if (e.data === S.PAUSED && root.classList.contains("is-playing") && !stopping) ui(false, true);
          },
          onError: fallBack,
        },
      });
    };
    var s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = fallBack;
    document.head.appendChild(s);
    setTimeout(function () {
      if (ytState === "loading") fallBack();
    }, 9000);
  }

  // ---- the record ------------------------------------------------------------
  function ramp(to, ms, done) {
    cancelAnimationFrame(fadeRaf);
    var from = vol;
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      vol = from + (to - from) * (1 - Math.pow(1 - k, 2));
      engine.volume(vol);
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    })(t0);
  }

  function ring() {
    if (!engine || !root.classList.contains("is-playing")) return;
    progress.style.strokeDashoffset = String(100 - (100 * engine.time()) / engine.duration());
    ringRaf = requestAnimationFrame(ring);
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

  function showScreen(on) {
    if (!screen) return;
    screen.classList.toggle("is-open", !!on);
    screen.setAttribute("aria-hidden", on ? "false" : "true");
  }

  // the look of playing or not; `keepScreen` leaves the video card open
  function ui(on, keepScreen) {
    root.classList.toggle("is-playing", on);
    if (screen) screen.classList.remove("is-loading");
    if (on) root.classList.add("is-started");
    disc.setAttribute("aria-pressed", on ? "true" : "false");
    disc.setAttribute("aria-label", (on ? "Pause " : "Play ") + disc.getAttribute("data-song"));
    showScreen(engine === video && (on || keepScreen));
    clearInterval(glints);
    cancelAnimationFrame(ringRaf);
    if (on) {
      glint();
      glints = setInterval(glint, 1900);
      ringRaf = requestAnimationFrame(ring);
    }
  }

  function start() {
    root.classList.remove("is-ended");
    vol = 0;
    engine.volume(0);
    engine.play();
    ui(true);
    ramp(VOLUME, 1400);
  }

  function stop() {
    stopping = true;
    ui(false);
    ramp(0, 500, function () {
      engine.pause();
      stopping = false;
    });
  }

  function ended() {
    ui(false);
    root.classList.add("is-ended");
    progress.style.strokeDashoffset = "0";
    setTimeout(function () {
      engine.rewind();
      root.classList.remove("is-started");
      progress.style.strokeDashoffset = "100";
    }, 1600);
  }

  if (screen)
    screen.querySelector(".pg-player__close").addEventListener("click", function () {
      if (root.classList.contains("is-playing")) stop();
      else showScreen(false);
    });

  disc.addEventListener("click", function () {
    if (root.classList.contains("is-playing")) return stop();
    if (ytState === "idle") {
      // open the card at once, the video fills it when it is ready
      engine = video;
      showScreen(true);
      screen.classList.add("is-loading");
      loadVideo();
      return;
    }
    if (ytState === "loading") return;
    engine = ytState === "ready" ? video : preview;
    start();
  });
})();
