// ---------------------------------------------------------------------------
// Talks, posters and seminars. Newest first. One object per entry.
//   type:   "talk" | "invited" | "poster" | "seminar"
//   date:   "YYYY-MM" (or "YYYY-MM-DD")
//   note:   optional, e.g. an award
//   links:  optional { slides: "files/...pdf", poster: "files/...pdf", video: "..." }
//           To share a poster, copy its PDF into files/ and uncomment the link.
// ---------------------------------------------------------------------------
window.TALKS = [
  {
    type: "talk",
    date: "2026-11", // month inferred from when the slides were made (9 Nov 2026)
    title: "Neural Operator Closures for Electrostatic Plasma",
    venue: "MIST Autumn Meeting 2026, Geological Society and Royal Society of Chemistry",
    location: "Burlington House, London",
    links: {},
  },
  {
    type: "poster",
    date: "2026-08",
    title: "A Neural Operator Closure for Landau Damping in Electrostatic Plasma",
    venue: "Poster session, Computational Plasma Science for Fusion Research (CPS-FR) Summer School, MIT Plasma Science and Fusion Center",
    location: "MIT, Cambridge MA",
    links: { /* poster: "files/MITposter.pdf" */ },
  },
  {
    type: "talk",
    date: "2026-06", // month inferred from when the slides were created (23 Jun 2026)
    title: "Neural Operators for the Plasma Closure Problem",
    venue: "QMUL School of Physical and Chemical Sciences PhD Symposium 2026",
    location: "London",
    note: "Best Talk Award",
    links: {},
  },
  {
    type: "talk",
    date: "2026-03",
    title: "A Machine Learning Closure for Plasma Fluid Models",
    venue: "AI for Science conference, Royal Society, hosted by the Alan Turing Institute",
    location: "London",
    links: { /* slides: "files/SamBurles_TuringSlide.pdf" */ },
  },
  {
    type: "poster",
    date: "2026-03",
    title: "Online Training of Neural Operator Closures for the Collisionless Damping of Plasma",
    venue: "AI for Science conference, Royal Society, hosted by the Alan Turing Institute",
    location: "London",
    links: { /* poster: "files/SamBurles_TuringPoster.pdf" */ },
  },
  {
    type: "poster",
    date: "2025-09",
    title: "A Data-Driven Plasma Closure Relation for Landau Damping in One Dimension",
    venue: "Machine Learning in Heliophysics 2025",
    location: "Madrid",
    note: "Early Career Researcher Award",
    links: { /* poster: "files/MLHelioPoster_SamuelBurles.pdf" */ },
  },
  {
    type: "poster",
    date: "2025-06",
    title: "A Neural Network Closure Relation for Landau Damping of Collisionless Plasma",
    venue: "QMUL School of Physical and Chemical Sciences PhD Symposium 2025",
    location: "London",
    links: { /* poster: "files/DataDrivenClosurePoster_SB.pdf" */ },
  },
];
