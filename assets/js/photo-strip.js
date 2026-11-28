// Photography on the home page: one row of the photographs in the
// photography site's Collection. The list is read live from that site's
// collection/picks.js (written by its ingest script), so a photograph added
// to the Collection shows up here too; the first `data-limit` are shown,
// from its thumbnails. Every frame is as tall as the others and as wide as
// its photograph asks (styled in custom.css under "Photography"), and a
// click opens the photograph on the Collection page. The section stays
// hidden if the list cannot be loaded.
(function () {
  var box = document.querySelector(".pg-photos");
  if (!box) return;
  var site = box.getAttribute("data-site");
  var limit = parseInt(box.getAttribute("data-limit"), 10) || 6;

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
    a.style.setProperty("--r", (p.w / p.h).toFixed(4));
    var img = document.createElement("img");
    img.src = site + "photos/" + p.file.slice(0, cut) + "/thumbs/" + p.file.slice(cut + 1);
    img.alt = p.title + (p.location ? ", " + p.location : "");
    img.width = p.w;
    img.height = p.h;
    img.loading = "lazy";
    img.decoding = "async";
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

  var s = document.createElement("script");
  s.src = site + "collection/picks.js";
  s.onload = function () {
    if (typeof COLLECTION_PICKS === "undefined" || !COLLECTION_PICKS.length) return;
    COLLECTION_PICKS.slice(0, limit).forEach(function (p) {
      box.appendChild(frame(p));
    });
    box.closest("section").hidden = false;
  };
  document.head.appendChild(s);
})();
