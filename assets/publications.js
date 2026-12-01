// Reads data/publications.bib and renders it.
//   <ol data-pubs="selected">  entries with selected = {true}, compact
//   <div data-pubs="all">      everything, grouped by year, with filters/search
// You should not need to edit this file; add papers to data/publications.bib.
(function () {
  const S = window.SITE || {};
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // --- Minimal BibTeX parser -----------------------------------------------
  function parseBib(src) {
    const out = [];
    src = src.replace(/^[ \t]*%.*$/gm, ""); // drop % comment lines
    let i = 0;
    while ((i = src.indexOf("@", i)) !== -1) {
      const m = /^@(\w+)\s*([{(])/.exec(src.slice(i));
      if (!m) { i++; continue; }
      const type = m[1].toLowerCase();
      const start = i, j = i + m[0].length;
      const open = m[2], close = open === "{" ? "}" : ")";
      // find the matching closing bracket
      let depth = 1, k = j;
      while (k < src.length && depth > 0) {
        if (src[k] === open) depth++;
        else if (src[k] === close) depth--;
        k++;
      }
      const body = src.slice(j, k - 1);
      i = k;
      if (type === "comment" || type === "preamble" || type === "string") continue;
      const comma = body.indexOf(",");
      if (comma < 0) continue;
      const entry = { type, key: body.slice(0, comma).trim(), fields: {}, raw: src.slice(start, k) };
      parseFields(body.slice(comma + 1), entry.fields);
      out.push(entry);
    }
    return out;
  }

  function parseFields(s, fields) {
    let p = 0;
    while (p < s.length) {
      const m = /^[\s,]*([\w:-]+)\s*=\s*/.exec(s.slice(p));
      if (!m) break;
      const name = m[1].toLowerCase();
      p += m[0].length;
      let val = "";
      if (s[p] === "{") {
        let depth = 0, q = p;
        do {
          if (s[q] === "{") depth++;
          else if (s[q] === "}") depth--;
          q++;
        } while (q < s.length && depth > 0);
        val = s.slice(p + 1, q - 1);
        p = q;
      } else if (s[p] === '"') {
        let q = p + 1, depth = 0;
        while (q < s.length && !(s[q] === '"' && depth === 0)) {
          if (s[q] === "{") depth++; else if (s[q] === "}") depth--;
          q++;
        }
        val = s.slice(p + 1, q);
        p = q + 1;
      } else {
        const q = s.slice(p).search(/[,\n]/);
        val = q < 0 ? s.slice(p) : s.slice(p, p + q);
        p += q < 0 ? s.length : q;
      }
      fields[name] = val.replace(/\s+/g, " ").trim();
    }
  }

  // --- LaTeX clean-up (common cases only) ----------------------------------
  const accents = { "'": "́", "`": "̀", "^": "̂", '"': "̈", "~": "̃", "c": "̧", "v": "̌", "=": "̄", ".": "̇", "u": "̆", "H": "̋" };
  function delatex(s) {
    return String(s || "")
      .replace(/\\([`'^"~=.]|[cvuH](?=[\s{]))\s*\{?\\?([a-zA-Z])\}?/g, (_, a, ch) => (ch + accents[a]).normalize("NFC"))
      .replace(/\\(ss|o|O|ae|AE|aa|AA|l|L)\b\s*/g, (_, x) => ({ ss: "ß", o: "ø", O: "Ø", ae: "æ", AE: "Æ", aa: "å", AA: "Å", l: "ł", L: "Ł" }[x]))
      .replace(/\\&/g, "&").replace(/\\%/g, "%").replace(/\\_/g, "_")
      .replace(/~/g, " ").replace(/--/g, "–")
      .replace(/\\(textit|emph|textbf|mathrm|text)\{([^{}]*)\}/g, "$2")
      .replace(/\$([^$]*)\$/g, "$1")
      .replace(/[{}]/g, "")
      .trim();
  }

  function formatAuthors(a) {
    const me = (S.bibName || "").toLowerCase();
    const list = delatex(a).split(/\s+and\s+/i).map((name) => {
      let last, first;
      if (name.includes(",")) { [last, first] = name.split(",").map((x) => x.trim()); }
      else { const parts = name.trim().split(/\s+/); last = parts.pop(); first = parts.join(" "); }
      if (/^others$/i.test(last)) return { text: "et al.", me: false };
      const initials = (first || "").split(/[\s-]+/).filter(Boolean).map((f) => f[0] + ".").join(" ");
      return { text: (initials ? initials + " " : "") + last, me: me && last.toLowerCase() === me };
    });
    const html = list.map((x) => x.me ? `<span class="me">${esc(x.text)}</span>` : esc(x.text));
    if (html.length <= 1) return html.join("");
    return html.slice(0, -1).join(", ") + (html.length > 2 ? "," : "") + " & " + html[html.length - 1];
  }

  function kind(e) {
    const f = e.fields;
    if (e.type === "article" && f.journal && !/arxiv/i.test(f.journal)) return "journal";
    if (e.type === "inproceedings" || e.type === "conference") return "conference";
    if (e.type === "phdthesis" || e.type === "mastersthesis") return "thesis";
    if (e.type === "incollection" || e.type === "inbook" || e.type === "book") return "chapter";
    return "preprint";
  }
  const kindLabel = { journal: "Journal articles", preprint: "Preprints", conference: "Conference papers", chapter: "Books & chapters", thesis: "Theses" };

  function arxivId(f) {
    if (f.eprint && (!f.archiveprefix || /arxiv/i.test(f.archiveprefix))) return f.eprint;
    if (f.arxiv) return f.arxiv;
    const m = /arxiv[.:\s/]*(?:abs\/)?(\d{4}\.\d{4,5})/i.exec((f.journal || "") + " " + (f.url || ""));
    return m ? m[1] : "";
  }

  function venue(e) {
    const f = e.fields;
    const parts = [];
    const v = f.journal || f.booktitle || f.school || f.publisher || (kind(e) === "preprint" ? "Preprint" : "");
    if (v) parts.push(`<em>${esc(delatex(v))}</em>`);
    if (f.volume) parts.push(esc(f.volume) + (f.number ? `(${esc(f.number)})` : ""));
    if (f.pages) parts.push(esc(delatex(f.pages)));
    if (f.year) parts.push(esc(f.year));
    let s = parts.join(", ");
    if (f.note) s += ` <span class="tag">${esc(delatex(f.note))}</span>`;
    return s;
  }

  let uid = 0;
  function renderEntry(e, compact) {
    const f = e.fields;
    const id = "pub" + uid++;
    const ax = arxivId(f);
    const doi = f.doi ? f.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") : "";
    const titleHref = doi ? `https://doi.org/${doi}` : ax ? `https://arxiv.org/abs/${ax}` : f.url || "";
    const title = esc(delatex(f.title));
    const badges = [];
    if (doi) badges.push(`<a href="https://doi.org/${esc(doi)}">DOI</a>`);
    if (ax) badges.push(`<a href="https://arxiv.org/abs/${esc(ax)}">arXiv</a>`);
    if (f.pdf) badges.push(`<a href="${esc(f.pdf)}">PDF</a>`);
    if (f.code) badges.push(`<a href="${esc(f.code)}">Code</a>`);
    const figs = parseFigures(f.figures);
    const thumb = f.thumbnail || (figs[0] && figs[0].src);
    if (figs.length) {
      gallery[e.key] = figs;
      badges.push(`<button data-gallery="${esc(e.key)}" data-index="0">Figures (${figs.length})</button>`);
    }
    if (!compact && f.abstract) badges.push(`<button data-toggle="${id}-abs">Abstract</button>`);
    if (!compact) badges.push(`<button data-toggle="${id}-bib">BibTeX</button>`);
    const thumbHtml = thumb
      ? `<button class="pub-thumb" data-gallery="${esc(e.key)}" data-index="0" aria-label="View figures from this paper"><img src="${esc(thumb)}" alt="" loading="lazy"></button>`
      : "";
    return `<li class="${thumb ? "has-thumb" : ""}">${thumbHtml}<div class="pub-body">
      <div class="pub-title">${titleHref ? `<a href="${esc(titleHref)}">${title}</a>` : title}</div>
      <div class="pub-authors">${formatAuthors(f.author || "")}</div>
      <div class="pub-venue">${venue(e)}</div>
      <div class="badges">${badges.join("")}</div>
      ${!compact && f.abstract ? `<div class="abstract" id="${id}-abs" hidden>${esc(delatex(f.abstract))}</div>` : ""}
      ${!compact ? `<pre class="bibtex" id="${id}-bib" hidden>${esc(toBibtex(e))}</pre>` : ""}
    </div></li>`;
  }

  // figures = {path | caption; path | caption}
  function parseFigures(s) {
    if (!s) return [];
    return s.split(";").map((part) => {
      const [src, ...cap] = part.split("|");
      return { src: src.trim(), caption: delatex(cap.join("|").trim()) };
    }).filter((x) => x.src);
  }

  // BibTeX shown to visitors: standard fields only, none of this site's extras.
  const siteOnly = new Set(["selected", "pdf", "code", "thumbnail", "figures", "note"]);
  function toBibtex(e) {
    const keys = Object.keys(e.fields).filter((k) => !siteOnly.has(k));
    const w = Math.max(...keys.map((k) => k.length));
    return `@${e.type}{${e.key},\n${keys.map((k) => `  ${k.padEnd(w)} = {${e.fields[k]}}`).join(",\n")}\n}`;
  }

  // --- Figure viewer --------------------------------------------------------
  const gallery = {};
  let viewer, cur = { key: null, i: 0 };
  function openViewer(key, i) {
    if (!viewer) {
      viewer = document.createElement("dialog");
      viewer.className = "figviewer";
      viewer.innerHTML = `<figure><img alt=""><figcaption></figcaption></figure>
        <div class="figviewer-bar">
          <button data-step="-1" aria-label="Previous figure">‹</button>
          <span class="figviewer-count"></span>
          <button data-step="1" aria-label="Next figure">›</button>
          <button data-close aria-label="Close">Close</button>
        </div>`;
      document.body.append(viewer);
      viewer.addEventListener("click", (ev) => {
        if (ev.target === viewer || ev.target.closest("[data-close]")) viewer.close();
        const s = ev.target.closest("[data-step]");
        if (s) show(cur.i + +s.dataset.step);
      });
      viewer.addEventListener("keydown", (ev) => {
        if (ev.key === "ArrowRight") show(cur.i + 1);
        if (ev.key === "ArrowLeft") show(cur.i - 1);
      });
    }
    cur.key = key;
    show(i);
    viewer.showModal();
  }
  function show(i) {
    const figs = gallery[cur.key];
    cur.i = (i + figs.length) % figs.length;
    const fig = figs[cur.i];
    const img = viewer.querySelector("img");
    if (!img.src.endsWith(fig.src)) {
      img.style.opacity = 0; // hide the previous figure until the new one has loaded
      img.onload = () => { img.style.opacity = 1; };
      img.src = fig.src;
    }
    img.alt = fig.caption;
    viewer.querySelector("figcaption").textContent = fig.caption;
    viewer.querySelector(".figviewer-count").textContent = `${cur.i + 1} / ${figs.length}`;
    viewer.querySelectorAll("[data-step]").forEach((b) => (b.hidden = figs.length < 2));
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-gallery]");
    if (b && gallery[b.dataset.gallery]) openViewer(b.dataset.gallery, +b.dataset.index || 0);
  });

  function sortKey(e) {
    const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    const m = e.fields.month ? (months[e.fields.month.slice(0, 3).toLowerCase()] || +e.fields.month || 0) : 0;
    return (+e.fields.year || 0) * 100 + m;
  }

  function renderAll(el, entries) {
    const toolbar = document.querySelector("[data-pub-toolbar]");
    const kinds = [...new Set(entries.map(kind))];
    let active = "all", query = "";
    if (toolbar) {
      const btns = [["all", "All"], ...Object.keys(kindLabel).filter((k) => kinds.includes(k)).map((k) => [k, kindLabel[k]])];
      toolbar.innerHTML = btns.map(([k, l]) => `<button data-kind="${k}" aria-pressed="${k === "all"}">${l}</button>`).join("")
        + `<input type="search" placeholder="Search title, author, journal…" aria-label="Search publications">`;
      toolbar.addEventListener("click", (ev) => {
        const b = ev.target.closest("button[data-kind]");
        if (!b) return;
        active = b.dataset.kind;
        toolbar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        draw();
      });
      toolbar.querySelector("input").addEventListener("input", (ev) => { query = ev.target.value.toLowerCase(); draw(); });
    }
    function draw() {
      uid = 0;
      const shown = entries.filter((e) => (active === "all" || kind(e) === active)
        && (!query || delatex([e.fields.title, e.fields.author, e.fields.journal, e.fields.booktitle, e.fields.year].join(" ")).toLowerCase().includes(query)));
      if (!shown.length) { el.innerHTML = '<p class="empty">No matching publications.</p>'; return; }
      const years = [...new Set(shown.map((e) => e.fields.year || "Undated"))];
      el.innerHTML = years.map((y) => `<div class="year">${esc(y)}</div><ol class="pubs">${
        shown.filter((e) => (e.fields.year || "Undated") === y).map((e) => renderEntry(e, false)).join("")}</ol>`).join("");
    }
    draw();
  }

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-toggle]");
    if (!b) return;
    const t = document.getElementById(b.dataset.toggle);
    if (t) t.hidden = !t.hidden;
  });

  const targets = document.querySelectorAll("[data-pubs]");
  if (!targets.length) return;
  fetch("data/publications.bib", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then((txt) => {
      const entries = parseBib(txt).sort((a, b) => sortKey(b) - sortKey(a));
      targets.forEach((el) => {
        if (el.dataset.pubs === "selected") {
          el.className = "pubs";
          const sel = entries.filter((e) => /^(true|yes|1)$/i.test(e.fields.selected || ""));
          el.innerHTML = (sel.length ? sel : entries.slice(0, 3)).map((e) => renderEntry(e, true)).join("");
        } else {
          renderAll(el, entries);
        }
      });
    })
    .catch(() => {
      targets.forEach((el) => {
        el.innerHTML = '<p class="empty">Could not load data/publications.bib. If you opened this file directly, ' +
          'run <code>python3 -m http.server</code> in the site folder and visit http://localhost:8000 instead.</p>';
      });
    });
})();
