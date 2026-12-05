// The project and paper cards (_includes/project_card.liquid,
// _layouts/research_card.liquid):
//   1. the Takeaways and Cite buttons unfold their panel under the links,
//      one at a time per card, and Copy puts the BibTeX on the clipboard;
//   2. every Star link with data-gh-repo="owner/name" (_includes/gh_star.liquid)
//      gets the repository's live star count in its badge. One GitHub search
//      request (repo:a/b repo:c/d ...) brings every count on the page at once:
//      on page load, every 60 s while the page is open, and when the tab comes
//      back into view. Search has its own quota (10 requests a minute without
//      a token), so this stays clear of the 60-an-hour core limit; a "limit
//      reached" answer pauses the polling until GitHub's reset time, and if
//      search refuses the query the counts are asked repository by
//      repository instead. The last known count shows at once from
//      localStorage; a count of zero shows no badge, and a count that goes up
//      pops briefly.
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
      if (open && card) {
        card.querySelectorAll(".rc__more[aria-expanded='true']").forEach(function (other) {
          if (other !== btn) set(other, false);
        });
      }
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
  // the repositories behind each stars total, by group (_includes/stars_total.liquid)
  var groups = {};
  var totalRepos = [];
  document.querySelectorAll("[data-total-repo]").forEach(function (el) {
    var r = el.getAttribute("data-total-repo").toLowerCase();
    var g = (groups[el.getAttribute("data-group")] = groups[el.getAttribute("data-group")] || []);
    if (g.indexOf(r) < 0) g.push(r);
    if (totalRepos.indexOf(r) < 0) totalRepos.push(r);
  });
  var summaries = document.querySelectorAll(".pub-stars[data-group]");
  if (!links.length && !totalRepos.length) return;
  var EVERY = 60 * 1000; // poll interval while the page is open
  var FRESH = 20 * 1000; // counts this recent are not asked for again
  var pausedUntil = 0;

  function format(n) {
    return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);
  }

  function show(link, n) {
    var badge = link.querySelector(".rc__star-count");
    if (!badge || typeof n !== "number") return;
    var before = badge.hidden ? null : Number(badge.getAttribute("data-n"));
    link.setAttribute("aria-label", "Star on GitHub, " + n + (n === 1 ? " star" : " stars"));
    if (n === 0) {
      badge.hidden = true;
      return;
    }
    badge.textContent = format(n);
    badge.setAttribute("data-n", n);
    badge.hidden = false;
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
  links.forEach(function (link) {
    var repo = link.getAttribute("data-gh-repo").toLowerCase();
    (byRepo[repo] = byRepo[repo] || []).push(link);
  });
  totalRepos.forEach(function (r) {
    byRepo[r] = byRepo[r] || [];
  });
  var repos = Object.keys(byRepo);
  var counts = {};

  // each line under the headings: shown once every repository in its group has a count
  function total() {
    summaries.forEach(function (line) {
      var repos = groups[line.getAttribute("data-group")] || [];
      if (!repos.length) return;
      var sum = 0;
      for (var i = 0; i < repos.length; i++) {
        if (typeof counts[repos[i]] !== "number") return;
        sum += counts[repos[i]];
      }
      line.querySelector(".pub-stars__n").textContent = sum.toLocaleString("en-US");
      line.querySelector(".pub-stars__k").textContent = repos.length;
      line.querySelector(".pub-stars__unit").textContent = repos.length === 1 ? "repository" : "repositories";
      line.hidden = false;
    });
  }

  function apply(repo, n) {
    repo = repo.toLowerCase();
    if (!byRepo[repo] || typeof n !== "number") return;
    try {
      localStorage.setItem("gh-stars:" + repo, JSON.stringify({ n: n, t: Date.now() }));
    } catch (e) {}
    counts[repo] = n;
    byRepo[repo].forEach(function (l) {
      show(l, n);
    });
    total();
  }

  function limited(r) {
    if (r.status !== 403 && r.status !== 429) return false;
    var reset = Number(r.headers.get("X-RateLimit-Reset"));
    pausedUntil = reset ? reset * 1000 : Date.now() + 15 * 60 * 1000;
    return true;
  }

  // one repository at a time, if search will not take the query
  function oneByOne() {
    repos.forEach(function (repo) {
      fetch("https://api.github.com/repos/" + repo, { cache: "no-store" })
        .then(function (r) {
          return limited(r) || !r.ok ? null : r.json();
        })
        .then(function (d) {
          if (d) apply(repo, d.stargazers_count);
        })
        .catch(function () {});
    });
  }

  function load(force) {
    if (Date.now() < pausedUntil) return;
    var oldest = Math.max.apply(
      null,
      repos.map(function (r) {
        var c = read(r);
        return c ? Date.now() - c.t : Infinity;
      })
    );
    if (!force && oldest < FRESH) return;
    var q = repos
      .map(function (r) {
        return "repo:" + r;
      })
      .join(" ");
    fetch("https://api.github.com/search/repositories?per_page=100&q=" + encodeURIComponent(q), { cache: "no-store" })
      .then(function (r) {
        if (limited(r)) return null;
        if (r.status === 422) {
          oneByOne();
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        if (!d || !Array.isArray(d.items)) return;
        d.items.forEach(function (it) {
          apply(it.full_name, it.stargazers_count);
        });
      })
      .catch(function () {});
  }

  repos.forEach(function (repo) {
    var cached = read(repo);
    if (cached) {
      counts[repo] = cached.n;
      byRepo[repo].forEach(function (l) {
        show(l, cached.n);
      });
    }
  });
  total();
  load(false);
  setInterval(function () {
    if (document.visibilityState === "visible") load(true);
  }, EVERY);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") load(false);
  });
})();
