# Personal website

A plain static site: HTML, one stylesheet and two small scripts. No build step.

## Editing content

| What | File |
|---|---|
| Name, role, affiliation, profile links, news | `data/site.js` |
| Publications | `data/publications.bib` (paste BibTeX from ADS / Scholar / the journal) |
| Talks and posters | `data/talks.js` |
| About text | `index.html` |
| Research themes | `research.html` |
| Photo | `assets/headshot.jpg` (square, ~400×400) |
| CV, slides, poster PDFs | `files/` (then link them from `site.js` / `talks.js`) |

Publications: add `selected = {true}` to an entry to show it on the home page.
`eprint`/`arxiv`, `doi`, `pdf` and `code` fields become buttons. Your name
(`bibName` in `site.js`) is highlighted in author lists.

Search the files for `TODO` to find placeholders that still need checking.

## Browser caching

GitHub Pages lets browsers keep files for 10 minutes. `publications.bib` is
always re-checked, so new papers show up at once. If you change a `.js` or
`.css` file, raise the `?v=` number on its links in the four HTML files
(e.g. `?v=2` → `?v=3`) so visitors get the new copy straight away:

```bash
cd ~/Documents/personal-website && sed -i -E 's/\?v=[0-9]+"/?v=3"/g' *.html
```

## Preview locally

```bash
cd ~/Documents/personal-website && python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening the HTML file directly won't load the
`.bib`, because browsers block file reads from `file://` pages.)

## Publishing on GitHub Pages

1. Create a public GitHub repository named exactly `<your-username>.github.io`.
2. Push this folder to it:
   ```bash
   cd ~/Documents/personal-website
   git init -b main && git add . && git commit -m "First version of site"
   git remote add origin git@github.com:<your-username>/<your-username>.github.io.git
   git push -u origin main
   ```
3. In the repository: Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. The site appears at `https://<your-username>.github.io` within a minute or two.
   Every later `git push` updates it.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

### Custom domain (optional)

Buy a domain (e.g. from Namecheap, Cloudflare or Porkbun), add it under
Settings → Pages → Custom domain, and set the DNS records GitHub shows you.
Tick "Enforce HTTPS" once the certificate is issued.
