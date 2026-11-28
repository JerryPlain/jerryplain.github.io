// Photography on the home page: a strip of the photographs in the
// photography site's Collection, in the Collection's order. The list is read
// live from that site's collection/picks.js (written by its ingest script),
// stamped by the minute so no browser holds on to an old list, so a
// photograph added to the Collection shows up here too. Every frame is as
// tall as the others and as wide as its photograph asks (styled in
// custom.css under "Photography"), and a click opens the photograph on the
// Collection page. `data-limit`, if set, caps how many are shown.
//
// When the frames run past the column the strip scrolls sideways: drag it
// with the mouse (it glides on a little when let go), swipe or two-finger
// scroll, or drag the slim bar underneath. The edge with more to come fades.
// The section stays hidden if the list cannot be loaded.
(function () {
  var box = document.querySelector(".pg-photos");
  if (!box) return;
  var site = box.getAttribute("data-site");
  var limit = parseInt(box.getAttribute("data-limit"), 10) || Infinity;
  var track = document.querySelector(".pg-track");
  var thumb = track && track.querySelector(".pg-track__thumb");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the Collection page's own photo ids: slug of the title + the file's hash
  function slug(s) {
    return String(s)
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function frame(p) {
    var cut = p.file.lastIndexOf("/");
    var hash = (p.file.match(/-([0-9a-f]{8})\.jpg$/) || [])[1];
    var a = document.createElement("a");
    a.className = "pg-photo";
    a.href = site + "collection/" + (hash ? "#" + slug(p.title) + "-" + hash : "");
    a.draggable = false;
    a.style.setProperty("--r", (p.w / p.h).toFixed(4));
    var img = document.createElement("img");
    img.src = site + "photos/" + p.file.slice(0, cut) + "/thumbs/" + p.file.slice(cut + 1);
    img.alt = p.title + (p.location ? ", " + p.location : "");
    img.width = p.w;
    img.height = p.h;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    var cap = document.createElement("span");
    cap.className = "pg-photo__cap";
    var title = document.createElement("span");
    title.className = "pg-photo__title";
    title.textContent = p.title;
    var where = document.createElement("span");
    where.className = "pg-photo__where";
    where.textContent = p.location || "";
    cap.append(title, where);
    a.append(img, cap);
    return a;
  }

  /* ---- the bar and the edge fades follow the scroll ---- */
  var thumbX = 0;
  function room() {
    return box.scrollWidth - box.clientWidth;
  }
  function sync() {
    var m = room();
    var fit = m <= 1;
    var x = box.scrollLeft;
    box.classList.toggle("is-fit", fit);
    box.classList.toggle("more-l", !fit && x > 1);
    box.classList.toggle("more-r", !fit && x < m - 1);
    if (!track) return;
    track.hidden = fit;
    if (fit) return;
    var tw = track.clientWidth;
    var w = Math.max(28, (tw * box.clientWidth) / box.scrollWidth);
    thumbX = (tw - w) * Math.min(1, Math.max(0, x / m));
    thumb.style.width = w + "px";
    thumb.style.transform = "translateX(" + thumbX + "px)";
  }

  // keep a drag going outside the element (a pointer already gone throws)
  function capture(el, e) {
    try {
      el.setPointerCapture(e.pointerId);
    } catch (err) {}
  }

  /* ---- mouse: drag the strip, let go and it glides to a stop ---- */
  var drag = null;
  var moved = false;
  var glide = 0;
  box.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || box.classList.contains("is-fit")) return;
    cancelAnimationFrame(glide);
    drag = { x: e.clientX, left: box.scrollLeft, lx: e.clientX, lt: e.timeStamp, v: 0 };
    moved = false;
  });
  box.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!moved) {
      if (Math.abs(dx) < 5) return;
      moved = true;
      capture(box, e);
      box.classList.add("is-dragging");
    }
    var dt = Math.max(1, e.timeStamp - drag.lt);
    drag.v = 0.7 * ((drag.lx - e.clientX) / dt) + 0.3 * drag.v;
    drag.lx = e.clientX;
    drag.lt = e.timeStamp;
    box.scrollLeft = drag.left - dx;
  });
  function release(e) {
    if (!drag) return;
    var v = drag.v;
    var paused = e.timeStamp - drag.lt > 90; // held still before letting go
    drag = null;
    if (!moved) return;
    box.classList.remove("is-dragging");
    if (reduced || paused || Math.abs(v) < 0.05) return;
    var last = performance.now();
    glide = requestAnimationFrame(function step(t) {
      var dt = Math.min(48, t - last);
      last = t;
      v *= Math.pow(0.94, dt / 16);
      var before = box.scrollLeft;
      box.scrollLeft = before + v * dt;
      if (Math.abs(v) > 0.02 && box.scrollLeft !== before) glide = requestAnimationFrame(step);
    });
  }
  box.addEventListener("pointerup", release);
  box.addEventListener("pointercancel", release);
  // a drag is not a click, and links and pictures are not dragged out
  box.addEventListener(
    "click",
    function (e) {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    },
    true
  );
  box.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });
  box.addEventListener(
    "wheel",
    function () {
      cancelAnimationFrame(glide);
    },
    { passive: true }
  );

  /* ---- the slim bar: drag its thumb, or press anywhere along it ---- */
  if (track) {
    track.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || track.hidden) return;
      e.preventDefault();
      cancelAnimationFrame(glide);
      var r = track.getBoundingClientRect();
      var w = thumb.offsetWidth;
      var at = e.clientX - r.left;
      var grab = at >= thumbX && at <= thumbX + w ? at - thumbX : w / 2;
      var to = function (cx) {
        var f = (cx - r.left - grab) / Math.max(1, r.width - w);
        box.scrollLeft = Math.min(1, Math.max(0, f)) * room();
      };
      var move = function (ev) {
        to(ev.clientX);
      };
      var up = function () {
        track.classList.remove("is-dragging");
        box.classList.remove("is-dragging");
        track.removeEventListener("pointermove", move);
        track.removeEventListener("pointerup", up);
        track.removeEventListener("pointercancel", up);
      };
      capture(track, e);
      track.classList.add("is-dragging");
      box.classList.add("is-dragging");
      to(e.clientX);
      track.addEventListener("pointermove", move);
      track.addEventListener("pointerup", up);
      track.addEventListener("pointercancel", up);
    });
  }

  var s = document.createElement("script");
  s.src = site + "collection/picks.js?t=" + Math.floor(Date.now() / 60000);
  s.onload = function () {
    if (typeof COLLECTION_PICKS === "undefined" || !COLLECTION_PICKS.length) return;
    COLLECTION_PICKS.slice(0, limit).forEach(function (p) {
      box.appendChild(frame(p));
    });
    box.closest("section").hidden = false;
    // lazy pictures off to the side of a scroller can wait until they are
    // dragged into view, so once the strip nears the screen load them all
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (en) {
          if (!en[0].isIntersecting) return;
          io.disconnect();
          box.querySelectorAll("img").forEach(function (img) {
            img.loading = "eager";
          });
        },
        { rootMargin: "600px 0px" }
      );
      io.observe(box);
    }
    sync();
    box.addEventListener("scroll", sync, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(sync).observe(box);
    else window.addEventListener("resize", sync);
  };
  document.head.appendChild(s);
})();
