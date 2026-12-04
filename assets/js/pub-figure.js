// Publication figure lightbox.
// Clicking a publication teaser (.thumbnail-hover-wrapper .preview, which
// carries the full figure in data-zoom-src) opens the figure centred in a
// white card over a blurred page. Click anywhere or press Escape to close.
// Video teasers (real-robot clips, the open-source project loops) open as a
// looping video instead, picked up where the card was, and hand their place
// back to the card on close. On the cards they play only while on screen and
// stay paused for readers who prefer reduced motion; clips marked
// data-autoplay (with preload="none") load only once they come into view.
// A clip with a .rc__progress hairline beside it runs that line with the
// loop. The hover card picks up the clip where the plate is.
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

  function open(src, alt, isVideo, startAt) {
    close();
    box = document.createElement("div");
    box.className = "pub-lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", alt || "Figure");
    var card = document.createElement("figure");
    card.className = "pub-lightbox__card";
    var media;
    if (isVideo) {
      media = document.createElement("video");
      media.src = src;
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
    card.appendChild(media);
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
      close();
      return;
    }
    var wrap = e.target.closest && e.target.closest(".thumbnail-hover-wrapper");
    if (!wrap) return;
    var teaser = wrap.querySelector(".preview");
    var src = teaser && (teaser.getAttribute("data-zoom-src") || teaser.getAttribute("src"));
    if (!src) return;
    e.preventDefault();
    var isVideo = teaser.tagName === "VIDEO";
    open(src, teaser.getAttribute("alt") || teaser.getAttribute("aria-label"), isVideo, isVideo ? teaser.currentTime : 0);
    if (isVideo) {
      from = teaser;
      teaser.pause();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });

  function setupVideos() {
    var teasers = document.querySelectorAll("ol.bibliography video.preview, .rc video.preview");
    if (!teasers.length) return;

    /* the progress hairlines: one frame loop for every clip that has one,
       running only while one of them plays */
    var bars = [];
    var raf = 0;
    function tick() {
      var any = false;
      bars.forEach(function (v) {
        if (v.duration) v._bar.style.transform = "scaleX(" + Math.min(1, v.currentTime / v.duration) + ")";
        if (!v.paused) any = true;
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
