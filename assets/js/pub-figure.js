// Publication figure lightbox.
// Clicking a publication teaser (.thumbnail-hover-wrapper .preview, which
// carries the full figure in data-zoom-src) opens the figure centred in a
// white card over a blurred page (a dark one if the figure was drawn for the
// dark theme). Click anywhere or press Escape to close.
// Video teasers (real-robot clips, the open-source project loops) open as a
// looping video instead, picked up where the card was, and hand their place
// back to the card on close. On the cards they play only while on screen and
// stay paused for readers who prefer reduced motion; clips marked
// data-autoplay (with preload="none") load only once they come into view.
// Their stills (data-poster) are fetched when the card comes near the screen,
// so that they do not compete with the first screen for the line.
// A clip with a .rc__progress hairline beside it runs that line with the
// loop. The hover card picks up the clip where the plate is.
// In the lightbox a clip can be paused at any moment: click it (or press
// Space or K), and a slim bar under it holds play/pause, a track to click or
// drag through the loop, and the time; the arrow keys step two seconds.
// The cross, Escape or a click beside the clip closes it.
(function () {
  var box = null;
  var from = null; // the card clip the open lightbox was started from
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function play(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  function close() {
    if (!box) return;
    var el = box;
    box = null;
    player = null;
    var shown = el.querySelector("video");
    if (from && shown) {
      try {
        from.currentTime = shown.currentTime;
      } catch (err) {}
      if (!reduceMotion && from.dataset.visible !== "0") play(from);
    }
    from = null;
    el.classList.remove("is-open");
    document.documentElement.classList.remove("pub-lightbox-open");
    setTimeout(function () {
      el.remove();
    }, 220);
  }

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  };
  var player = null; // the open clip's controls

  function clock(t) {
    t = Math.max(0, Math.floor(t || 0));
    return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2);
  }

  // Wraps the lightbox video in a player that can pause, scrub and step
  function makePlayer(media) {
    var wrap = document.createElement("div");
    wrap.className = "pub-player";
    wrap.appendChild(media);
    var big = document.createElement("button");
    big.type = "button";
    big.className = "pub-player__big";
    big.setAttribute("aria-label", "Play");
    big.innerHTML = ICON.play;
    var bar = document.createElement("div");
    bar.className = "pub-player__bar";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pub-player__btn";
    var track = document.createElement("div");
    track.className = "pub-player__track";
    var fill = document.createElement("div");
    fill.className = "pub-player__fill";
    track.appendChild(fill);
    var time = document.createElement("span");
    time.className = "pub-player__time";
    bar.appendChild(btn);
    bar.appendChild(track);
    bar.appendChild(time);
    wrap.appendChild(big);
    wrap.appendChild(bar);

    function sync() {
      var paused = media.paused;
      wrap.classList.toggle("is-paused", paused);
      btn.innerHTML = paused ? ICON.play : ICON.pause;
      btn.setAttribute("aria-label", paused ? "Play" : "Pause");
    }
    function toggle() {
      if (media.paused) play(media);
      else media.pause();
    }
    function step(dt) {
      if (!media.duration) return;
      media.currentTime = (media.currentTime + dt + media.duration) % media.duration;
    }
    media.addEventListener("play", sync);
    media.addEventListener("pause", sync);
    media.addEventListener("click", toggle);
    big.addEventListener("click", toggle);
    btn.addEventListener("click", toggle);

    var dragging = false;
    function seekTo(ev) {
      var r = track.getBoundingClientRect();
      var x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      if (media.duration) media.currentTime = x * media.duration;
    }
    track.addEventListener("pointerdown", function (ev) {
      dragging = true;
      track.setPointerCapture(ev.pointerId);
      seekTo(ev);
    });
    track.addEventListener("pointermove", function (ev) {
      if (dragging) seekTo(ev);
    });
    track.addEventListener("pointerup", function () {
      dragging = false;
    });

    function loop() {
      if (media.duration) {
        fill.style.transform = "scaleX(" + Math.min(1, media.currentTime / media.duration) + ")";
        time.textContent = clock(media.currentTime) + " / " + clock(media.duration);
      }
      if (player && player.wrap === wrap) requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    sync();
    return { wrap: wrap, toggle: toggle, step: step };
  }

  // For a clip, cardClip is the card's video: its poster shows, already at
  // the clip's full size, until the HD file has loaded, and its own file
  // stands in if the HD one fails.
  function open(src, alt, isVideo, startAt, cardClip, isNight) {
    close();
    box = document.createElement("div");
    box.className = "pub-lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", alt || "Figure");
    var card = document.createElement("figure");
    card.className = "pub-lightbox__card" + (isVideo ? " pub-lightbox__card--video" : isNight ? " pub-lightbox__card--night" : "");
    var media;
    if (isVideo) {
      media = document.createElement("video");
      media.src = src;
      if (cardClip) {
        var poster = cardClip.getAttribute("poster");
        if (poster) media.setAttribute("poster", poster);
        if (cardClip.videoWidth) {
          // large, in the clip's proportions: the lightbox's max sizes scale it down
          media.width = 2000;
          media.height = Math.round((2000 * cardClip.videoHeight) / cardClip.videoWidth);
        }
        media.addEventListener("error", function () {
          var fallback = cardClip.currentSrc || cardClip.getAttribute("src");
          if (fallback && media.getAttribute("src") !== fallback) media.src = fallback;
        });
      }
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.autoplay = true;
      media.setAttribute("aria-label", alt || "");
      if (startAt) {
        media.addEventListener("loadedmetadata", function () {
          media.currentTime = startAt;
        });
      }
    } else {
      media = document.createElement("img");
      media.src = src;
      media.alt = alt || "";
    }
    if (isVideo) {
      var x = document.createElement("button");
      x.type = "button";
      x.className = "pub-lightbox__close";
      x.setAttribute("aria-label", "Close");
      x.innerHTML = ICON.close;
      x.addEventListener("click", close);
      player = makePlayer(media);
      card.appendChild(player.wrap);
      card.appendChild(x);
    } else {
      card.appendChild(media);
    }
    box.appendChild(card);
    document.body.appendChild(box);
    document.documentElement.classList.add("pub-lightbox-open");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (box) box.classList.add("is-open");
      });
    });
  }

  document.addEventListener("click", function (e) {
    if (box && box.contains(e.target)) {
      // a figure closes on any click; a clip only from beside it (or its cross)
      if (!player || e.target === box) close();
      return;
    }
    var wrap = e.target.closest && e.target.closest(".thumbnail-hover-wrapper");
    if (!wrap) return;
    // a card may hold a day and a night cut of its clip; open the one on show
    var shown = [].filter.call(wrap.querySelectorAll(".preview"), function (el) {
      return el.offsetWidth > 0;
    });
    var teaser = shown[0] || wrap.querySelector(".preview");
    var src = teaser && (teaser.getAttribute("data-zoom-src") || teaser.getAttribute("src"));
    if (!src) return;
    e.preventDefault();
    var isVideo = teaser.tagName === "VIDEO";
    open(
      src,
      teaser.getAttribute("alt") || teaser.getAttribute("aria-label"),
      isVideo,
      isVideo ? teaser.currentTime : 0,
      isVideo ? teaser : null,
      teaser.classList.contains("rc__visual--night")
    );
    if (isVideo) {
      from = teaser;
      teaser.pause();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!box) return;
    if (e.key === "Escape") return close();
    if (!player) return;
    if (e.key === " " || e.key === "k" || e.key === "K") {
      e.preventDefault();
      player.toggle();
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      player.step(e.key === "ArrowRight" ? 2 : -2);
    }
  });

  function setupVideos() {
    var teasers = document.querySelectorAll("ol.bibliography video.preview, .rc video.preview");
    if (!teasers.length) return;

    function still(v) {
      if (v.dataset.poster) v.poster = v.dataset.poster;
    }
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            near.unobserve(en.target);
            still(en.target);
          });
        },
        { rootMargin: "1000px 600px" }
      );
      teasers.forEach(function (v) {
        near.observe(v);
      });
    } else teasers.forEach(still);

    /* the progress hairlines: one frame loop for every clip that has one,
       running only while one of them plays */
    var bars = [];
    var raf = 0;
    function tick() {
      var any = false;
      bars.forEach(function (v) {
        // two cuts can share one hairline: only the playing one moves it
        if (v.paused) return;
        if (v.duration) v._bar.style.transform = "scaleX(" + Math.min(1, v.currentTime / v.duration) + ")";
        any = true;
      });
      raf = any ? requestAnimationFrame(tick) : 0;
    }

    teasers.forEach(function (v) {
      if (reduceMotion) {
        v.removeAttribute("autoplay");
        v.pause();
      }
      var bar = v.parentNode.querySelector(".rc__progress");
      if (bar) {
        v._bar = bar;
        bars.push(v);
        v.addEventListener("playing", function () {
          if (!raf) raf = requestAnimationFrame(tick);
        });
      }
      var wrap = v.closest(".thumbnail-hover-wrapper");
      var hover = wrap && wrap.querySelector(".thumbnail-hover-overlay video");
      if (!hover) return;
      wrap.addEventListener("mouseenter", function () {
        if (hover.preload === "none") hover.preload = "auto";
        try {
          hover.currentTime = v.currentTime;
        } catch (err) {}
        if (!reduceMotion) play(hover);
      });
      wrap.addEventListener("mouseleave", function () {
        hover.pause();
      });
    });

    if (reduceMotion) return;
    if (!("IntersectionObserver" in window)) {
      teasers.forEach(function (v) {
        if (v.hasAttribute("data-autoplay")) play(v);
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          var v = en.target;
          v.dataset.visible = en.isIntersecting ? "1" : "0";
          if (en.isIntersecting && v !== from) play(v);
          else v.pause();
        });
      },
      { threshold: 0.15 }
    );
    teasers.forEach(function (v) {
      io.observe(v);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupVideos);
  else setupVideos();
})();
