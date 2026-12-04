// The open-source project cards (_includes/project_card.liquid):
//   1. the Takeaways and Cite buttons unfold their panel under the links,
//      one at a time per card, and Copy puts the BibTeX on the clipboard;
//   2. every link with data-gh-repo="owner/name" gets the repository's live
//      stargazer count in its .rc__star-count badge, from the public GitHub
//      API. One request per owner (/users/<owner>/repos, about 5 kB) brings
//      every count at once: on page load, every 90 s while the page is open,
//      and when the tab comes back into view. GitHub allows a visitor 60
//      requests an hour without a token, and counts even unchanged (304)
//      answers, so the pace stays under that, and a "limit reached" answer
//      pauses the polling until GitHub's reset time. The last known count
//      shows at once from localStorage and stays if GitHub cannot be reached;
//      a count that goes up pops briefly.
(function () {
  function set(btn, open) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.hidden = !open;
    requestAnimationFrame(function () {
      panel.classList.toggle("is-open", open);
    });
  }
  document.querySelectorAll(".rc__more[aria-controls]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      // one panel at a time in a card: Takeaways or Cite
      var card = btn.closest(".rc");
      if (open && card)
        card.querySelectorAll(".rc__more[aria-expanded='true']").forEach(function (other) {
          if (other !== btn) set(other, false);
        });
      set(btn, open);
    });
  });
  document.querySelectorAll(".rc__copy[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = document.getElementById(btn.getAttribute("data-copy"));
      if (!src || !navigator.clipboard) return;
      navigator.clipboard.writeText(src.textContent.trim()).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () {
          btn.textContent = "Copy";
        }, 1600);
      });
    });
  });
})();

(function () {
  var links = document.querySelectorAll("[data-gh-repo]");
  if (!links.length) return;
  var EVERY = 90 * 1000; // poll interval while the page is open
  var FRESH = 20 * 1000; // a count this recent is not asked for again
  var pausedUntil = 0;

  function format(n) {
    return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);
  }

  function show(link, n) {
    var badge = link.querySelector(".rc__star-count");
    if (!badge || typeof n !== "number") return;
    var before = badge.hidden ? null : Number(badge.getAttribute("data-n"));
    badge.textContent = format(n);
    badge.setAttribute("data-n", n);
    badge.hidden = false;
    link.setAttribute("aria-label", "Star on GitHub, " + n + (n === 1 ? " star" : " stars"));
    if (before !== null && n > before) {
      badge.classList.remove("is-bumped");
      void badge.offsetWidth; // restart the animation
      badge.classList.add("is-bumped");
    }
  }

  function read(repo) {
    try {
      return JSON.parse(localStorage.getItem("gh-stars:" + repo));
    } catch (e) {
      return null;
    }
  }

  var byRepo = {};
  var owners = {};
  links.forEach(function (link) {
    var repo = link.getAttribute("data-gh-repo");
    (byRepo[repo] = byRepo[repo] || []).push(link);
    owners[repo.split("/")[0]] = true;
  });

  function apply(repo, n) {
    try {
      localStorage.setItem("gh-stars:" + repo, JSON.stringify({ n: n, t: Date.now() }));
    } catch (e) {}
    byRepo[repo].forEach(function (l) {
      show(l, n);
    });
  }

  function load(force) {
    if (Date.now() < pausedUntil) return;
    var repos = Object.keys(byRepo);
    var newest = Math.min.apply(
      null,
      repos.map(function (r) {
        var c = read(r);
        return c ? Date.now() - c.t : Infinity;
      })
    );
    if (!force && newest < FRESH) return;
    Object.keys(owners).forEach(function (owner) {
      fetch("https://api.github.com/users/" + owner + "/repos?per_page=100", { cache: "no-store" })
        .then(function (r) {
          if (r.status === 403 || r.status === 429) {
            var reset = Number(r.headers.get("X-RateLimit-Reset"));
            pausedUntil = reset ? reset * 1000 : Date.now() + 15 * 60 * 1000;
            return null;
          }
          return r.ok ? r.json() : null;
        })
        .then(function (list) {
          if (!Array.isArray(list)) return;
          list.forEach(function (d) {
            var repo = owner + "/" + d.name;
            if (byRepo[repo] && typeof d.stargazers_count === "number") apply(repo, d.stargazers_count);
          });
        })
        .catch(function () {});
    });
  }

  Object.keys(byRepo).forEach(function (repo) {
    var cached = read(repo);
    if (cached)
      byRepo[repo].forEach(function (l) {
        show(l, cached.n);
      });
  });
  load(false);
  setInterval(function () {
    if (document.visibilityState === "visible") load(true);
  }, EVERY);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") load(false);
  });
})();
