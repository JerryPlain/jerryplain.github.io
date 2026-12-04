// The open-source project cards (_includes/project_card.liquid):
//   1. the Takeaways button unfolds the key findings under the links;
//   2. every link with data-gh-repo="owner/name" gets the repository's live
//      stargazer count in its .rc__star-count badge, read from the public
//      GitHub API. Counts are kept for ten minutes in localStorage, so a
//      visitor browsing the site makes a handful of requests an hour (the API
//      allows 60 per hour without a token); if a request fails the last known
//      count stays, and with none the badge simply stays hidden.
(function () {
  document.querySelectorAll(".rc__more[aria-controls]").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      requestAnimationFrame(function () {
        panel.classList.toggle("is-open", open);
      });
    });
  });
})();

(function () {
  var links = document.querySelectorAll("[data-gh-repo]");
  if (!links.length) return;
  var TTL = 10 * 60 * 1000;

  function format(n) {
    return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);
  }

  function show(link, n) {
    var badge = link.querySelector(".rc__star-count");
    if (!badge || typeof n !== "number") return;
    badge.textContent = format(n);
    badge.hidden = false;
    link.setAttribute("aria-label", "Star on GitHub, " + n + (n === 1 ? " star" : " stars"));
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
    var repo = link.getAttribute("data-gh-repo");
    (byRepo[repo] = byRepo[repo] || []).push(link);
  });

  Object.keys(byRepo).forEach(function (repo) {
    var cached = read(repo);
    if (cached) {
      byRepo[repo].forEach(function (l) {
        show(l, cached.n);
      });
      if (Date.now() - cached.t < TTL) return;
    }
    fetch("https://api.github.com/repos/" + repo, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        if (!d || typeof d.stargazers_count !== "number") return;
        try {
          localStorage.setItem("gh-stars:" + repo, JSON.stringify({ n: d.stargazers_count, t: Date.now() }));
        } catch (e) {}
        byRepo[repo].forEach(function (l) {
          show(l, d.stargazers_count);
        });
      })
      .catch(function () {});
  });
})();
