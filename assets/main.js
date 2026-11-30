(() => {
  const root = document.documentElement;

  document.getElementById("year").textContent = new Date().getFullYear();

  const toggle = document.querySelector(".theme-toggle");
  toggle.addEventListener("click", () => {
    const current = root.dataset.theme ||
      (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = current === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    document.querySelectorAll(".projects, .bento, .community, .writing, .hero__text").forEach((group) => {
      group.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", `${i * 70}ms`));
    });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  document.querySelectorAll(".project").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  const links = [...document.querySelectorAll(".nav__links a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  const langColors = {
    Kotlin: "#A97BFF", Java: "#b07219", Scala: "#c22d40", Shell: "#89e051",
    JavaScript: "#f1e05a", TypeScript: "#3178c6", "C++": "#f34b7d", C: "#555555",
    "Objective-C": "#438eff", Python: "#3572A5", Swift: "#F05138", Rust: "#dea584",
    HTML: "#e34c26", Dart: "#00B4AB", Go: "#00ADD8",
  };

  const timeAgo = (iso) => {
    const s = (Date.now() - new Date(iso)) / 1000;
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600]];
    for (const [u, sec] of units) {
      const v = Math.floor(s / sec);
      if (v >= 1) return `${v} ${u}${v > 1 ? "s" : ""} ago`;
    }
    return "just now";
  };

  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);

  const reposEl = document.querySelector(".repos");
  const user = reposEl.dataset.user;
  const hidden = [`${user}.github.io`, "WhereIsMyBeer"];
  const fallback = () => {
    reposEl.innerHTML = `<p class="repos__note">Couldn't reach GitHub right now — browse everything on <a href="https://github.com/${user}" target="_blank" rel="noopener">github.com/${user}</a>.</p>`;
  };

  fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=30`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((repos) => {
      const list = repos
        .filter((r) => !r.archived && !hidden.includes(r.name))
        .slice(0, 6);
      if (!list.length) return fallback();
      reposEl.innerHTML = list.map((r) => `
        <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <span class="repo__name">${esc(r.name)}${r.fork ? '<span class="repo__fork">fork</span>' : ""}</span>
          <p class="repo__desc">${esc(r.description || "No description yet.")}</p>
          <span class="repo__meta">
            ${r.language ? `<span class="repo__lang"><i style="--c:${langColors[r.language] || "var(--muted)"}"></i>${esc(r.language)}</span>` : ""}
            ${r.stargazers_count ? `<span>★ ${r.stargazers_count}</span>` : ""}
            <span>${timeAgo(r.pushed_at)}</span>
          </span>
        </a>`).join("");
    })
    .catch(fallback);
})();
