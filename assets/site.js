// Shared header, footer, profile links, news and talks rendering.
// You should not need to edit this file; content lives in data/.
(function () {
  const S = window.SITE;
  const here = location.pathname.split("/").pop() || "index.html";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Header
  const header = document.createElement("header");
  header.className = "site";
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html">${esc(S.name)}</a>
    <nav>${S.nav.map((n) => `<a href="${n.href}"${n.href === here ? ' class="active" aria-current="page"' : ""}>${esc(n.label)}</a>`).join("")}</nav>
  </div>`;
  document.body.prepend(header);

  // Footer
  const footer = document.createElement("footer");
  footer.className = "site";
  footer.innerHTML = `<div class="wrap">
    <span>© ${new Date().getFullYear()} ${esc(S.name)}</span>
    <span>${esc(S.affiliation)}</span>
  </div>`;
  document.body.append(footer);

  if (S.name) document.title = document.title ? `${document.title} · ${S.name}` : S.name;

  // Profile links: <div data-links></div>
  const L = S.links;
  const linkDefs = [
    ["email", "Email", L.email && `mailto:${L.email}`],
    ["cv", "CV", L.cv],
    ["scholar", "Google Scholar", L.scholar],
    ["orcid", "ORCID", L.orcid],
    ["ads", "NASA ADS", L.ads],
    ["github", "GitHub", L.github],
    ["linkedin", "LinkedIn", L.linkedin],
  ];
  document.querySelectorAll("[data-links]").forEach((el) => {
    el.className = "links";
    el.innerHTML = linkDefs.filter((d) => d[2]).map(([, label, href]) => `<a href="${esc(href)}">${label}</a>`).join("");
  });

  // Text slots: <span data-site="name|role|affiliation">
  document.querySelectorAll("[data-site]").forEach((el) => { el.textContent = S[el.dataset.site] || ""; });

  // News: <ul data-news></ul>
  document.querySelectorAll("[data-news]").forEach((el) => {
    el.className = "news";
    const n = +el.dataset.news || S.news.length;
    el.innerHTML = S.news.slice(0, n).map((x) => `<li><time>${esc(x.date)}</time><span>${x.text}</span></li>`).join("")
      || '<li class="empty">No news yet.</li>';
  });

  // Awards: <ul data-awards></ul>
  document.querySelectorAll("[data-awards]").forEach((el) => {
    el.className = "news";
    el.innerHTML = (S.awards || []).map((x) => `<li><time>${esc(x.year)}</time><span>${esc(x.text)}</span></li>`).join("");
  });

  // Talks: <ol data-talks></ol>
  const typeLabel = { talk: "Talk", invited: "Invited talk", poster: "Poster", seminar: "Seminar" };
  document.querySelectorAll("[data-talks]").forEach((el) => {
    const T = (window.TALKS || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    el.className = "talks";
    el.innerHTML = T.map((t) => {
      const links = Object.entries(t.links || {}).map(([k, v]) => `<a href="${esc(v)}">${esc(k)}</a>`).join("");
      return `<li><time>${esc(t.date)}</time><div>
        <div class="pub-title">${esc(t.title)}<span class="tag">${typeLabel[t.type] || esc(t.type)}</span></div>
        <div class="pub-venue">${esc(t.venue)}${t.location ? ", " + esc(t.location) : ""}${t.note ? ` <span class="tag">${esc(t.note)}</span>` : ""}</div>
        ${links ? `<div class="badges">${links}</div>` : ""}
      </div></li>`;
    }).join("") || '<li class="empty">No talks yet.</li>';
  });
})();
