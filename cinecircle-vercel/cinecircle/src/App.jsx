import { useState, useEffect } from "react";

/* =========================================================================
   CINECIRCLE — movie/series review & entertainment hub
   Front-end functional prototype. CMS, moderation, and scoring logic are
   simulated with React state + a localStorage-backed storage shim
   (see src/lib/storage.js) rather than a real database or server.
   Search this file for "REAL INFRA:" comments marking where production
   systems (auth, database, CAPTCHA, media hosting) would plug in.
   ========================================================================= */

/* ---------------------------- Design tokens ----------------------------- */
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

.cc-root {
  --pink: #D98B9A;
  --pink-ink: #A85C6C;
  --sand: #EDE0D0;
  --cream: #FFFDF9;
  --blush: #F3D4D9;
  --ink: #3D3030;
  --blue: #6F8FAE;
  --blue-tint: #DCE7EE;
  --card: #FFFFFF;
  --border: #E8DCCB;
  font-family: 'Inter', sans-serif;
  background: var(--cream);
  color: var(--ink);
  min-height: 100vh;
  transition: background .2s ease, color .2s ease;
}
.cc-root.dark {
  --pink: #E39CAA;
  --pink-ink: #F0B9C4;
  --sand: #3B2C2C;
  --cream: #221A1B;
  --blush: #4A2E34;
  --ink: #F3E9E4;
  --blue: #93B4CE;
  --blue-tint: #2B3B45;
  --card: #2B2122;
  --border: #4A3A38;
}
.cc-display { font-family: 'Baloo 2', sans-serif; }
.cc-mono { font-family: 'JetBrains Mono', monospace; }

.cc-bg-cream { background: var(--cream); }
.cc-bg-card { background: var(--card); }
.cc-bg-sand { background: var(--sand); }
.cc-bg-blush { background: var(--blush); }
.cc-bg-pink { background: var(--pink); }
.cc-bg-blue { background: var(--blue); }
.cc-bg-blue-tint { background: var(--blue-tint); }
.cc-text-ink { color: var(--ink); }
.cc-text-pink { color: var(--pink-ink); }
.cc-text-blue { color: var(--blue); }
.cc-text-muted { color: var(--ink); opacity: 0.6; }
.cc-border { border: 1px solid var(--border); }
.cc-border-t { border-top: 1px solid var(--border); }
.cc-border-b { border-bottom: 1px solid var(--border); }

.cc-btn-primary { background: var(--pink); color: #fff; font-weight: 600; transition: filter .15s ease, transform .1s ease; }
.cc-btn-primary:hover { filter: brightness(1.08); }
.cc-btn-primary:active { transform: scale(0.98); }
.cc-btn-secondary { background: var(--blue); color: #fff; font-weight: 600; transition: filter .15s ease; }
.cc-btn-secondary:hover { filter: brightness(1.08); }
.cc-btn-outline { background: transparent; border: 1.5px solid var(--pink); color: var(--pink-ink); font-weight: 600; }
.cc-btn-outline:hover { background: var(--blush); }
.cc-btn-ghost { background: transparent; color: var(--ink); }
.cc-btn-ghost:hover { background: var(--sand); }

.cc-chip { background: var(--blush); color: var(--pink-ink); font-weight: 600; }
.cc-chip-blue { background: var(--blue-tint); color: var(--blue); font-weight: 600; }

.cc-ticket {
  position: relative;
  background: var(--card);
  border: 1.5px dashed var(--pink);
}
.cc-ticket::before, .cc-ticket::after {
  content: "";
  position: absolute;
  width: 14px; height: 14px;
  background: var(--cream);
  border: 1.5px dashed var(--pink);
  border-radius: 999px;
  top: 50%; transform: translateY(-50%);
}
.cc-ticket::before { left: -8px; }
.cc-ticket::after { right: -8px; }

.cc-star { color: var(--pink); }
.cc-star-empty { color: var(--border); }

.cc-scroll::-webkit-scrollbar { height: 6px; width: 6px; }
.cc-scroll::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }

.cc-focus:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }

.cc-fade-in { animation: cc-fade .25s ease; }
@keyframes cc-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

.cc-spin { animation: cc-spin 1s linear infinite; }
@keyframes cc-spin { to { transform: rotate(360deg); } }
`;

/* ------------------------------ Seed data -------------------------------- */
const CRITICS = [
  { id: "c1", name: "Reema Vaswani", photo: "https://i.pravatar.cc/150?img=32", specialty: "Prestige drama & world cinema", bio: "Reema has covered festival cinema for twelve years, with a soft spot for slow-burn character studies.", twitter: "@reemawrites" },
  { id: "c2", name: "Owen Castellano", photo: "https://i.pravatar.cc/150?img=13", specialty: "Genre, horror & franchise blockbusters", bio: "Owen grew up on VHS horror and now writes the site's franchise-tracking column, Sequel Watch.", twitter: "@owencwatches" },
  { id: "c3", name: "Priya Nakamura", photo: "https://i.pravatar.cc/150?img=47", specialty: "Television & limited series", bio: "Priya reviews prestige and streaming television, with an ongoing project ranking every finale of the decade.", twitter: "@priyabinges" },
];

const MOVIES = [
  { id: "m1", type: "movie", title: "The Long Static", releaseDate: "2026-03-14", runtime: 128, genres: ["Sci-Fi", "Drama"], platforms: ["Streamly", "PlexPass"], poster: "https://picsum.photos/seed/longstatic/500/750", trailerUrl: "https://example.com/trailer/long-static", synopsis: "A signal engineer stranded on a dying relay station starts hearing a voice that shouldn't be there.", cast: ["Mina Torres", "Aldous Kwan", "Fern Ibori"], crew: ["Dir. Sable Achterberg", "Wr. Denny Okafor"], criticId: "c1", criticRating: 4.5, criticText: "A hushed, patient film that trusts silence more than dialogue — by the final act, that trust pays off in full. The sound design alone is worth the price of admission.", criticSpoilers: false },
  { id: "m2", type: "movie", title: "Paper Tigers Burn", releaseDate: "2025-11-02", runtime: 104, genres: ["Action", "Thriller"], platforms: ["Vaultbox"], poster: "https://picsum.photos/seed/papertigers/500/750", trailerUrl: "https://example.com/trailer/paper-tigers", synopsis: "A disgraced smuggler has one night to move a shipment across a city on lockdown.", cast: ["Joaquín Reyes", "Delphine Wu"], crew: ["Dir. Marta Solheim"], criticId: "c2", criticRating: 3.5, criticText: "Loud, propulsive, occasionally dumb in the most entertaining way possible. The third act chase alone justifies the runtime.", criticSpoilers: false },
  { id: "m3", type: "series", title: "Harbor Season 2", releaseDate: "2026-01-09", runtime: 48, genres: ["Mystery", "Drama"], platforms: ["Streamly"], poster: "https://picsum.photos/seed/harbor2/500/750", trailerUrl: "https://example.com/trailer/harbor-s2", synopsis: "A coastal town's second missing-persons case in a decade reopens old wounds for the local sheriff.", cast: ["Greta Lindqvist", "Ola Sesay"], crew: ["Showrunner Beck Marlowe"], criticId: "c3", criticRating: 4, criticText: "Season two trades the shock of the first run for something slower and sadder, and mostly earns it. A mid-season detour drags, but the finale lands hard.", criticSpoilers: true },
  { id: "m4", type: "movie", title: "Confetti State", releaseDate: "2026-02-20", runtime: 96, genres: ["Comedy"], platforms: ["PlexPass", "Vaultbox"], poster: "https://picsum.photos/seed/confetti/500/750", trailerUrl: "https://example.com/trailer/confetti-state", synopsis: "A campaign staffer accidentally becomes the frontrunner in a small-town mayoral race.", cast: ["Ines Okafor", "Tobias Lang"], crew: ["Dir. Ravi Deshpande"], criticId: "c1", criticRating: 3, criticText: "Broad and a little sitcom-shaped, but the cast commits so hard it's charming in spite of itself.", criticSpoilers: false },
  { id: "m5", type: "movie", title: "Undertow", releaseDate: "2025-09-05", runtime: 112, genres: ["Horror"], platforms: ["Vaultbox"], poster: "https://picsum.photos/seed/undertow/500/750", trailerUrl: "https://example.com/trailer/undertow", synopsis: "A marine biologist's research dive uncovers something that has been waiting under the reef for a very long time.", cast: ["Solveig Andersen", "Marcus Yeboah"], crew: ["Dir. Cass Okoye"], criticId: "c2", criticRating: 4, criticText: "Genuinely unsettling in the way only patient horror can be — it earns its jump scares by making you wait for them.", criticSpoilers: false },
  { id: "m6", type: "series", title: "Low Orbit", releaseDate: "2026-05-01", runtime: 42, genres: ["Sci-Fi", "Thriller"], platforms: ["Streamly", "Vaultbox"], poster: "https://picsum.photos/seed/loworbit/500/750", trailerUrl: "https://example.com/trailer/low-orbit", synopsis: "Six astronauts on a decaying space station realize the ground crew has stopped answering.", cast: ["Femi Adeyemi", "Katarina Novak"], crew: ["Showrunner Denny Okafor"], criticId: "c3", criticRating: 4.5, criticText: "Claustrophobic, tightly plotted, and genuinely tense from episode one — the rare series that improves as it narrows its scope.", criticSpoilers: false },
  { id: "m7", type: "movie", title: "Late Bloom", releaseDate: "2025-12-12", runtime: 118, genres: ["Drama", "Romance"], platforms: ["PlexPass"], poster: "https://picsum.photos/seed/latebloom/500/750", trailerUrl: "https://example.com/trailer/late-bloom", synopsis: "Two former bandmates reunite for one last tour thirty years after their acrimonious split.", cast: ["Odile Marchetti", "Grant Wexford"], crew: ["Dir. Sable Achterberg"], criticId: "c1", criticRating: 4, criticText: "A quiet heartbreaker that resists every easy reconciliation the genre usually reaches for.", criticSpoilers: false },
  { id: "m8", type: "movie", title: "Static Bloom Redux", releaseDate: "2026-07-18", runtime: 101, genres: ["Sci-Fi", "Action"], platforms: ["Streamly"], poster: "https://picsum.photos/seed/staticbloom/500/750", trailerUrl: "https://example.com/trailer/static-bloom-redux", synopsis: "A director's-cut re-release adds forty minutes of restored footage to a cult favorite.", cast: ["Mina Torres", "Joaquín Reyes"], crew: ["Dir. Marta Solheim"], criticId: "c2", criticRating: 3.5, criticText: "The extended cut clarifies the plot without quite justifying the extra runtime — recommended for fans, optional for newcomers.", criticSpoilers: false },
];

const SEED_REVIEWS = [
  { id: "r1", movieId: "m1", author: "CineFan_Priya", verified: true, joinDate: "2024-02-11", reviewCount: 38, rating: 5, text: "Watched this twice in one week. The final ten minutes recontextualize everything before them and I'm still thinking about it days later.", spoiler: false, date: "2026-03-16", upvotes: 24, reports: 0, status: "published" },
  { id: "r2", movieId: "m1", author: null, verified: false, rating: 3, text: "Beautifully shot but a little too slow for me — I get what it was going for, just wasn't my speed.", spoiler: false, date: "2026-03-15", upvotes: 6, reports: 0, status: "published" },
  { id: "r3", movieId: "m1", author: "Dorian_K", verified: true, joinDate: "2023-08-02", reviewCount: 112, rating: 4.5, text: "The relay station set design deserves its own award category. Ending spoiler ahead: the voice was the station itself, and once you clock that the whole runtime rewards a rewatch.", spoiler: true, date: "2026-03-20", upvotes: 41, reports: 0, status: "published" },
  { id: "r4", movieId: "m2", author: "ActionAddict99", verified: true, joinDate: "2025-01-30", reviewCount: 19, rating: 4, text: "Turn your brain off and have a blast. The rooftop sequence is one of the best pure action set-pieces this year.", spoiler: false, date: "2025-11-05", upvotes: 15, reports: 0, status: "published" },
  { id: "r5", movieId: "m2", author: null, verified: false, rating: 2, text: "Style over substance, and the dialogue is rough in places.", spoiler: false, date: "2025-11-04", upvotes: 3, reports: 0, status: "published" },
  { id: "r6", movieId: "m3", author: "HarborHead", verified: true, joinDate: "2024-11-19", reviewCount: 7, rating: 4.5, text: "Slower start than season one but the payoff in episode 7 had me audibly gasping.", spoiler: false, date: "2026-01-15", upvotes: 19, reports: 0, status: "published" },
  { id: "r7", movieId: "m5", author: null, verified: false, rating: 4, text: "Didn't sleep well after this one, which I mean as a compliment.", spoiler: false, date: "2025-09-08", upvotes: 9, reports: 0, status: "published" },
  { id: "r8", movieId: "m6", author: "OrbitObsessed", verified: true, joinDate: "2026-01-02", reviewCount: 4, rating: 5, text: "Best new sci-fi series in years. The sound mixing during the depressurization scene in episode 3 is unbelievable.", spoiler: false, date: "2026-05-04", upvotes: 33, reports: 0, status: "published" },
  { id: "r9", movieId: "m7", author: "Odile_Fan", verified: true, joinDate: "2022-06-14", reviewCount: 201, rating: 4, text: "Grant Wexford's best performance in a decade. Quietly devastating.", spoiler: false, date: "2025-12-14", upvotes: 12, reports: 0, status: "published" },
];

const ARTICLES = [
  { id: "a1", title: "Why Slow Cinema Is Having a Streaming Moment", category: "analysis", cover: "https://picsum.photos/seed/article1/700/420", author: "Reema Vaswani", date: "2026-03-22", tags: ["Sci-Fi", "Trend"], status: "published", body: "Patience used to be a hard sell on streaming platforms built for the second-screen viewer. That's shifting. Titles like The Long Static are finding real audiences by refusing to rush — and the data suggests viewers are staying for it, not despite it. This piece traces the last three years of slow-cinema breakouts and asks what changed in how platforms surface them." },
  { id: "a2", title: "The Quiet Comeback of the Two-Hander Drama", category: "analysis", cover: "https://picsum.photos/seed/article2/700/420", author: "Priya Nakamura", date: "2026-01-30", tags: ["Drama"], status: "published", body: "Late Bloom is the latest in a small wave of films built almost entirely around two actors and a room. We look at why studios that once chased ensemble spectacle are quietly funding smaller, dialogue-driven work again — and whether the trend has staying power." },
  { id: "a3", title: "Inside the Sound Design of Low Orbit", category: "feature", cover: "https://picsum.photos/seed/article3/700/420", author: "Owen Castellano", date: "2026-05-10", tags: ["Sci-Fi", "Behind the Scenes"], status: "published", body: "The sound team behind Low Orbit spent four months recording pressurized-cabin ambience before a single episode was mixed. We spoke with the supervising sound editor about building dread out of near-silence, and why the show's loudest moment is actually the absence of noise." },
];

const VIDEOS = [
  { id: "v1", title: "Every Ending, Ranked: Season Finales of 2026 (So Far)", description: "Priya ranks every major streaming finale from this year.", thumbnail: "https://picsum.photos/seed/video1/500/300", mediaUrl: "https://example.com/video/finales-ranked", category: "Video Essay", date: "2026-06-01" },
  { id: "v2", title: "Set Visit: The Long Static", description: "Behind the scenes on the relay station set build.", thumbnail: "https://picsum.photos/seed/video2/500/300", mediaUrl: "https://example.com/video/set-visit-long-static", category: "Behind the Scenes", date: "2026-03-25" },
  { id: "v3", title: "Trailer Breakdown: Static Bloom Redux", description: "Frame-by-frame look at the new restored footage.", thumbnail: "https://picsum.photos/seed/video3/500/300", mediaUrl: "https://example.com/video/trailer-breakdown-sbr", category: "Trailer Breakdown", date: "2026-07-01" },
];

const PODCAST = {
  id: "p1",
  name: "Reel Talk Weekly",
  cover: "https://picsum.photos/seed/podcast/400/400",
  episodes: [
    { id: "e1", title: "Ep. 84 — The Long Static & the Return of Patient Sci-Fi", description: "Reema and Owen debate whether slow-burn sci-fi is back for good.", mediaUrl: "https://example.com/podcast/ep84", duration: "52 min", date: "2026-03-18" },
    { id: "e2", title: "Ep. 85 — Franchise Fatigue Check-In", description: "A mid-year look at sequels, reboots, and one director's-cut re-release.", mediaUrl: "https://example.com/podcast/ep85", duration: "47 min", date: "2026-07-20" },
    { id: "e3", title: "Ep. 86 — Harbor, Low Orbit, and the New TV Mystery Boom", description: "Priya joins to talk about the streaming mystery renaissance.", mediaUrl: "https://example.com/podcast/ep86", duration: "61 min", date: "2026-05-06" },
  ],
};

const COLLECTIONS = [
  { id: "col1", title: "Editor's Picks: Best Sci-Fi Right Now", blurb: "From a dying relay station to a decaying space station — this year's strongest sci-fi is patient, quiet, and a little bit scared of silence.", movieIds: ["m1", "m6", "m8"] },
  { id: "col2", title: "Perfect for a Rainy Sunday", blurb: "Slow, tender, and unhurried: five films for when you want to feel something without leaving the couch.", movieIds: ["m7", "m1", "m3"] },
];

const PROFANITY_LIST = ["idiot", "stupid", "garbage", "trash", "crap"];
const SPAM_PATTERNS = ["http://", "https://", "www.", "buy now", "click here"];

/* ------------------------------ Utilities -------------------------------- */
function uid(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function scanContent(text) {
  const lower = text.toLowerCase();
  const hitProfanity = PROFANITY_LIST.some((w) => lower.includes(w));
  const hitSpam = SPAM_PATTERNS.some((w) => lower.includes(w));
  if (hitProfanity) return { flagged: true, reason: "Contains flagged language" };
  if (hitSpam) return { flagged: true, reason: "Looks like spam or contains a link" };
  return { flagged: false, reason: null };
}

// Community score: verified ratings count fully, anonymous ratings count at
// half weight. REAL INFRA: in production this weighting would also fold in
// device/IP trust signals rather than relying purely on the verified flag.
function communityScore(reviews) {
  const pub = reviews.filter((r) => r.status === "published");
  if (pub.length === 0) return { avg: null, count: 0 };
  let sum = 0;
  let weight = 0;
  pub.forEach((r) => {
    const w = r.verified ? 1.0 : 0.5;
    sum += r.rating * w;
    weight += w;
  });
  return { avg: weight ? sum / weight : null, count: pub.length };
}

function fmtDate(d) {
  try {
    return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return d;
  }
}

/* ------------------------------ Small bits -------------------------------- */
function Stars({ value, size = "text-base" }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <span className={`${size} cc-mono`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= full || (n === full + 1 && half) ? "cc-star" : "cc-star-empty"}>
          ★
        </span>
      ))}
    </span>
  );
}

function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1 text-2xl cc-focus" role="radiogroup" aria-label="Star rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={`cc-focus transition-transform hover:scale-110 ${n <= value ? "cc-star" : "cc-star-empty"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function Chip({ children, blue }) {
  return <span className={`${blue ? "cc-chip-blue" : "cc-chip"} text-xs px-2.5 py-1 rounded-full`}>{children}</span>;
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.45)" }}>
      <div className={`cc-bg-card cc-border rounded-2xl p-6 ${wide ? "max-w-2xl" : "max-w-md"} w-full max-h-[85vh] overflow-y-auto cc-scroll cc-fade-in`}>
        <div className="flex items-start justify-between mb-4">
          <h3 className="cc-display text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="cc-btn-ghost cc-focus rounded-full w-8 h-8 flex items-center justify-center text-lg">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------ Nav / Shell -------------------------------- */
const NAV_ITEMS = [
  { key: "home", label: "Home" },
  { key: "recommendations", label: "Recommendations" },
  { key: "reviews", label: "Reviews" },
  { key: "analysis", label: "Movie Analysis" },
  { key: "newreleases", label: "New Releases" },
];

function TopNav({ view, setView, role, setRole, dark, setDark }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="cc-bg-card cc-border-b sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button onClick={() => setView({ name: "home" })} className="cc-display text-2xl font-extrabold cc-text-pink cc-focus rounded">
          CineCircle
        </button>
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => setView({ name: item.key })}
              className={`px-3 py-2 rounded-lg text-sm font-semibold cc-focus transition-colors ${
                view.name === item.key ? "cc-bg-blush cc-text-pink" : "cc-btn-ghost"
              }`}
            >
              {item.label}
            </button>
          ))}
          {["editor", "critic", "admin"].includes(role) && (
            <button
              onClick={() => setView({ name: "cms" })}
              className={`px-3 py-2 rounded-lg text-sm font-semibold cc-focus ${view.name === "cms" ? "cc-bg-blue-tint cc-text-blue" : "cc-btn-ghost"}`}
            >
              CMS
            </button>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="cc-bg-sand cc-border rounded-lg text-xs font-semibold px-2 py-2 cc-focus cc-mono"
            aria-label="Simulated role"
          >
            <option value="reader">Reader</option>
            <option value="verified">Verified User</option>
            <option value="critic">Critic</option>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
          <button
            onClick={() => setDark(!dark)}
            aria-label="Toggle dark mode"
            className="cc-btn-ghost cc-border cc-focus rounded-lg w-9 h-9 flex items-center justify-center"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <button className="md:hidden cc-btn-ghost cc-focus rounded-lg w-9 h-9 flex items-center justify-center" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden cc-border-t px-4 py-2 flex flex-col gap-1">
          {[...NAV_ITEMS, ...(["editor", "critic", "admin"].includes(role) ? [{ key: "cms", label: "CMS" }] : [])].map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setView({ name: item.key });
                setMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-lg text-sm font-semibold cc-btn-ghost cc-focus"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Cards -------------------------------- */
function MovieCard({ movie, reviews, onOpen, size = "normal" }) {
  const score = communityScore(reviews.filter((r) => r.movieId === movie.id));
  return (
    <button onClick={() => onOpen(movie.id)} className="text-left cc-focus rounded-2xl group w-full">
      <div className={`overflow-hidden rounded-2xl cc-border ${size === "large" ? "aspect-[3/4]" : "aspect-[2/3]"}`}>
        <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
      </div>
      <div className="mt-2">
        <p className="font-semibold text-sm leading-snug line-clamp-2">{movie.title}</p>
        <div className="flex items-center gap-2 mt-1 text-xs cc-text-muted">
          <span>{movie.releaseDate.slice(0, 4)}</span>
          {score.avg !== null && (
            <span className="cc-text-pink font-semibold flex items-center gap-0.5">★ {score.avg.toFixed(1)}</span>
          )}
        </div>
      </div>
    </button>
  );
}

/* ------------------------------ Home -------------------------------- */
function Home({ movies, reviews, articles, setView, openMovie, openCollection, playMedia }) {
  const feature = movies[0];
  const trending = movies.slice(1, 4);
  const latestArticles = articles.slice(0, 2);
  const spotlightCollection = COLLECTIONS[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Hero */}
      <section className="grid md:grid-cols-5 gap-6 items-stretch">
        <div className="md:col-span-3 cc-bg-card cc-border rounded-3xl overflow-hidden flex flex-col sm:flex-row">
          <img src={feature.poster} alt={feature.title} className="sm:w-2/5 h-56 sm:h-auto object-cover" />
          <div className="p-6 flex flex-col justify-center gap-3">
            <Chip>Editor's Spotlight</Chip>
            <h1 className="cc-display text-3xl font-extrabold leading-tight">{feature.title}</h1>
            <p className="text-sm cc-text-muted line-clamp-3">{feature.synopsis}</p>
            <div className="flex gap-2 pt-1">
              <button onClick={() => openMovie(feature.id)} className="cc-btn-primary rounded-xl px-4 py-2 text-sm cc-focus">
                Read the review
              </button>
              <button
                onClick={() => playMedia({ type: "video", title: `${feature.title} — Trailer`, url: feature.trailerUrl })}
                className="cc-btn-outline rounded-xl px-4 py-2 text-sm cc-focus"
              >
                ▶ Watch trailer
              </button>
            </div>
          </div>
        </div>
        <div className="md:col-span-2 cc-bg-blush rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <p className="cc-display text-lg font-bold cc-text-pink">{spotlightCollection.title}</p>
            <p className="text-sm mt-2 cc-text-muted line-clamp-4">{spotlightCollection.blurb}</p>
          </div>
          <div className="flex -space-x-3 mt-4">
            {spotlightCollection.movieIds.slice(0, 3).map((id) => {
              const m = movies.find((mm) => mm.id === id);
              return <img key={id} src={m.poster} className="w-14 h-20 object-cover rounded-lg cc-border" alt={m.title} />;
            })}
          </div>
          <button onClick={() => openCollection(spotlightCollection.id)} className="cc-btn-secondary rounded-xl px-4 py-2 text-sm mt-4 self-start cc-focus">
            View collection →
          </button>
        </div>
      </section>

      {/* Trending asymmetric row */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="cc-display text-xl font-bold">Trending Reviews</h2>
          <button onClick={() => setView({ name: "reviews" })} className="text-sm cc-text-pink font-semibold cc-focus">See all →</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
          {trending.map((m) => (
            <MovieCard key={m.id} movie={m} reviews={reviews} onOpen={openMovie} />
          ))}
        </div>
      </section>

      {/* Articles + video asymmetric split */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <h2 className="cc-display text-xl font-bold">From the Desk</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {latestArticles.map((a) => (
              <button key={a.id} onClick={() => setView({ name: "analysis", articleId: a.id })} className="text-left cc-bg-card cc-border rounded-2xl overflow-hidden cc-focus">
                <img src={a.cover} alt="" className="w-full h-32 object-cover" />
                <div className="p-4">
                  <Chip blue>{a.category === "analysis" ? "Analysis" : "Feature"}</Chip>
                  <p className="font-semibold text-sm mt-2 leading-snug">{a.title}</p>
                  <p className="text-xs cc-text-muted mt-1">{a.author} · {fmtDate(a.date)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="cc-bg-sand rounded-2xl p-5">
          <h2 className="cc-display text-lg font-bold mb-3">Latest Video</h2>
          <button onClick={() => playMedia({ type: "video", title: VIDEOS[0].title, url: VIDEOS[0].mediaUrl })} className="text-left cc-focus block w-full">
            <div className="relative rounded-xl overflow-hidden">
              <img src={VIDEOS[0].thumbnail} alt="" className="w-full h-32 object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <span className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-lg">▶</span>
              </div>
            </div>
            <p className="text-sm font-semibold mt-2 leading-snug">{VIDEOS[0].title}</p>
          </button>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------ Recommendations -------------------------------- */
function Recommendations({ movies, reviews, openMovie, openCollection }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <h1 className="cc-display text-2xl font-extrabold">Recommendations</h1>
      {COLLECTIONS.map((col, idx) => (
        <section key={col.id} className={`grid md:grid-cols-4 gap-5 items-start ${idx % 2 === 1 ? "md:[&>div:first-child]:order-last" : ""}`}>
          <div className="cc-bg-blush rounded-2xl p-5 md:col-span-1">
            <p className="cc-display font-bold text-lg cc-text-pink">{col.title}</p>
            <p className="text-sm mt-2 cc-text-muted">{col.blurb}</p>
            <button onClick={() => openCollection(col.id)} className="cc-btn-primary rounded-xl px-4 py-2 text-sm mt-3 cc-focus">Explore →</button>
          </div>
          <div className="md:col-span-3 grid grid-cols-3 gap-4">
            {col.movieIds.map((id) => {
              const m = movies.find((mm) => mm.id === id);
              return <MovieCard key={id} movie={m} reviews={reviews} onOpen={openMovie} />;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------ Reviews listing -------------------------------- */
function ReviewsListing({ movies, reviews, openMovie }) {
  const [type, setType] = useState("all");
  const [genre, setGenre] = useState("all");
  const [year, setYear] = useState("all");
  const [rating, setRating] = useState("any");
  const [platform, setPlatform] = useState("all");

  const genres = Array.from(new Set(movies.flatMap((m) => m.genres))).sort();
  const years = Array.from(new Set(movies.map((m) => m.releaseDate.slice(0, 4)))).sort().reverse();
  const platforms = Array.from(new Set(movies.flatMap((m) => m.platforms))).sort();

  const filtered = movies.filter((m) => {
    if (type !== "all" && m.type !== type) return false;
    if (genre !== "all" && !m.genres.includes(genre)) return false;
    if (year !== "all" && !m.releaseDate.startsWith(year)) return false;
    if (platform !== "all" && !m.platforms.includes(platform)) return false;
    if (rating !== "any") {
      const s = communityScore(reviews.filter((r) => r.movieId === m.id));
      const min = parseFloat(rating);
      if (!s.avg || s.avg < min) return false;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="cc-display text-2xl font-extrabold">Reviews</h1>
      <div className="flex gap-2">
        {["all", "movie", "series"].map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`px-4 py-2 rounded-full text-sm font-semibold cc-focus ${type === t ? "cc-bg-pink text-white" : "cc-bg-sand"}`}
          >
            {t === "all" ? "All" : t === "movie" ? "Movies" : "Series"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="cc-bg-card cc-border rounded-lg px-3 py-2 text-sm cc-focus">
          <option value="all">All genres</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="cc-bg-card cc-border rounded-lg px-3 py-2 text-sm cc-focus">
          <option value="all">All years</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={rating} onChange={(e) => setRating(e.target.value)} className="cc-bg-card cc-border rounded-lg px-3 py-2 text-sm cc-focus">
          <option value="any">Any rating</option>
          <option value="4">4+ stars</option>
          <option value="3">3+ stars</option>
          <option value="2">2+ stars</option>
        </select>
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="cc-bg-card cc-border rounded-lg px-3 py-2 text-sm cc-focus">
          <option value="all">All platforms</option>
          {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <p className="cc-text-muted text-sm py-10 text-center">No titles match those filters yet — try widening your search.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {filtered.map((m) => <MovieCard key={m.id} movie={m} reviews={reviews} onOpen={openMovie} />)}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Movie Analysis -------------------------------- */
function MovieAnalysis({ articles, articleId, setView }) {
  const article = articles.find((a) => a.id === articleId);
  if (article) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => setView({ name: "analysis" })} className="text-sm cc-text-pink font-semibold mb-4 cc-focus">← Back to Movie Analysis</button>
        <img src={article.cover} alt="" className="w-full h-64 object-cover rounded-2xl cc-border" />
        <Chip blue>{article.category === "analysis" ? "Analysis" : "Feature"}</Chip>
        <h1 className="cc-display text-3xl font-extrabold mt-3">{article.title}</h1>
        <p className="text-sm cc-text-muted mt-1">{article.author} · {fmtDate(article.date)}</p>
        <p className="mt-5 leading-relaxed">{article.body}</p>
      </div>
    );
  }
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="cc-display text-2xl font-extrabold">Movie Analysis</h1>
      <p className="cc-text-muted text-sm -mt-4">Long-form editorial pieces — distinct from our star-rated reviews.</p>
      <div className="grid sm:grid-cols-3 gap-5">
        {articles.map((a) => (
          <button key={a.id} onClick={() => setView({ name: "analysis", articleId: a.id })} className="text-left cc-bg-card cc-border rounded-2xl overflow-hidden cc-focus">
            <img src={a.cover} alt="" className="w-full h-36 object-cover" />
            <div className="p-4">
              <Chip blue>{a.category === "analysis" ? "Analysis" : "Feature"}</Chip>
              <p className="font-semibold text-sm mt-2 leading-snug">{a.title}</p>
              <p className="text-xs cc-text-muted mt-1">{a.author} · {fmtDate(a.date)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ New Releases -------------------------------- */
function NewReleases({ movies, reviews, openMovie }) {
  const sorted = [...movies].sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  const [big, ...rest] = sorted;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="cc-display text-2xl font-extrabold">New Releases</h1>
      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-1 md:row-span-2">
          <MovieCard movie={big} reviews={reviews} onOpen={openMovie} size="large" />
        </div>
        {rest.slice(0, 6).map((m) => <MovieCard key={m.id} movie={m} reviews={reviews} onOpen={openMovie} />)}
      </div>
    </div>
  );
}

/* ------------------------------ Review Page -------------------------------- */
function ReviewPage({ movieId, movies, reviews, critics, setReviews, setModerationQueue, role, deviceId, anonReviewedMovies, setAnonReviewedMovies, openMovie, openCritic, setView, playMedia }) {
  const movie = movies.find((m) => m.id === movieId);
  const critic = critics.find((c) => c.id === movie.criticId);
  const movieReviews = reviews.filter((r) => r.movieId === movieId && r.status === "published");
  const score = communityScore(movieReviews);
  const [sort, setSort] = useState("newest");
  const [showSubmit, setShowSubmit] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [reported, setReported] = useState({});

  const sortedReviews = [...movieReviews].sort((a, b) => {
    if (sort === "newest") return new Date(b.date) - new Date(a.date);
    if (sort === "highest") return b.rating - a.rating;
    if (sort === "helpful") return b.upvotes - a.upvotes;
    return 0;
  });

  const related = movies.filter((m) => m.id !== movie.id && m.genres.some((g) => movie.genres.includes(g))).slice(0, 4);

  function upvote(id) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r)));
  }

  function report(review) {
    if (reported[review.id]) return;
    setReported((p) => ({ ...p, [review.id]: true }));
    setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, reports: r.reports + 1 } : r)));
    setModerationQueue((prev) => [
      ...prev,
      { id: uid("mod"), reviewId: review.id, movieId: movie.id, reason: "Reported by a reader", snippet: review.text.slice(0, 90), createdAt: new Date().toISOString() },
    ]);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => setView({ name: "reviews" })} className="text-sm cc-text-pink font-semibold mb-4 cc-focus">← Back to Reviews</button>

      {/* Header */}
      <div className="grid md:grid-cols-3 gap-6">
        <img src={movie.poster} alt={movie.title} className="rounded-2xl cc-border w-full aspect-[2/3] object-cover md:col-span-1" />
        <div className="md:col-span-2 space-y-3">
          <div className="flex gap-2 flex-wrap">
            {movie.genres.map((g) => <Chip key={g}>{g}</Chip>)}
            <Chip blue>{movie.type === "movie" ? "Movie" : "Series"}</Chip>
          </div>
          <h1 className="cc-display text-3xl font-extrabold">{movie.title}</h1>
          <p className="text-sm cc-text-muted">{fmtDate(movie.releaseDate)} · {movie.runtime} min</p>
          <p className="text-sm leading-relaxed">{movie.synopsis}</p>
          <button
            onClick={() => playMedia({ type: "video", title: `${movie.title} — Trailer`, url: movie.trailerUrl })}
            className="cc-btn-outline rounded-xl px-4 py-2 text-sm cc-focus"
          >
            ▶ Watch trailer
          </button>
          <div className="flex flex-wrap gap-4 pt-2 text-sm">
            <div>
              <p className="cc-text-muted text-xs mb-1">Where to watch</p>
              <div className="flex gap-2 flex-wrap">
                {movie.platforms.map((p) => <span key={p} className="cc-bg-sand rounded-full px-3 py-1 text-xs font-semibold">{p}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Critic review */}
      <section className="cc-ticket rounded-2xl p-6 mt-8">
        <div className="flex items-center gap-3">
          <img src={critic.photo} alt={critic.name} className="w-12 h-12 rounded-full object-cover" />
          <div>
            <button onClick={() => openCritic(critic.id)} className="font-semibold text-sm cc-focus">{critic.name}</button>
            <p className="text-xs cc-text-muted">{critic.specialty}</p>
          </div>
          <div className="ml-auto text-right">
            <Stars value={movie.criticRating} size="text-lg" />
            <p className="cc-mono text-xs cc-text-muted">{movie.criticRating.toFixed(1)} / 5</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed">
          {movie.criticSpoilers ? <SpoilerText text={movie.criticText} /> : movie.criticText}
        </p>
      </section>

      {/* Community score */}
      <section className="cc-bg-blush rounded-2xl p-6 mt-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-xs cc-text-muted mb-1">Community score</p>
          <div className="flex items-baseline gap-2">
            <span className="cc-display text-4xl font-extrabold cc-text-pink">{score.avg ? score.avg.toFixed(1) : "—"}</span>
            <span className="text-sm cc-text-muted">from {score.count} review{score.count === 1 ? "" : "s"}</span>
          </div>
          <p className="text-xs cc-text-muted mt-1">Verified reviews count fully; anonymous reviews count at half weight.</p>
        </div>
        <button onClick={() => setShowSubmit(true)} className="cc-btn-primary rounded-xl px-5 py-2.5 text-sm cc-focus">Write a review</button>
      </section>

      {/* Cast & crew */}
      <section className="grid sm:grid-cols-2 gap-6 mt-8 text-sm">
        <div>
          <p className="font-semibold cc-display mb-2">Cast</p>
          <p className="cc-text-muted">{movie.cast.join(", ")}</p>
        </div>
        <div>
          <p className="font-semibold cc-display mb-2">Crew</p>
          <p className="cc-text-muted">{movie.crew.join(", ")}</p>
        </div>
      </section>

      {/* Reviews feed */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="cc-display text-xl font-bold">Visitor Reviews</h2>
          <div className="flex items-center gap-2">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="cc-bg-card cc-border rounded-lg px-3 py-1.5 text-xs cc-focus">
              <option value="newest">Newest</option>
              <option value="highest">Highest rated</option>
              <option value="helpful">Most helpful</option>
            </select>
            <button onClick={() => setShowPolicy(true)} className="text-xs cc-text-blue font-semibold cc-focus">Moderation policy</button>
          </div>
        </div>
        <div className="space-y-4">
          {sortedReviews.length === 0 && <p className="cc-text-muted text-sm">No reviews yet — be the first to write one.</p>}
          {sortedReviews.map((r) => (
            <div key={r.id} className="cc-bg-card cc-border rounded-2xl p-4">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <div className="flex items-center gap-2">
                  {r.verified ? (
                    <span className="font-semibold text-sm">{r.author}</span>
                  ) : (
                    <span className="font-semibold text-sm italic cc-text-muted">Anonymous</span>
                  )}
                  {r.verified && <Chip blue>Verified</Chip>}
                </div>
                <Stars value={r.rating} size="text-sm" />
              </div>
              {r.verified && <p className="text-xs cc-text-muted mt-0.5">Joined {fmtDate(r.joinDate)} · {r.reviewCount} reviews</p>}
              <div className="text-sm mt-2 leading-relaxed">
                {r.spoiler ? <SpoilerText text={r.text} /> : r.text}
              </div>
              <div className="flex items-center gap-4 mt-3 text-xs">
                <span className="cc-text-muted">{fmtDate(r.date)}</span>
                <button onClick={() => upvote(r.id)} className="cc-text-pink font-semibold cc-focus">👍 Helpful ({r.upvotes})</button>
                <button onClick={() => report(r)} disabled={reported[r.id]} className={`font-semibold cc-focus ${reported[r.id] ? "cc-text-muted" : "cc-text-blue"}`}>
                  {reported[r.id] ? "Reported" : "Report"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="cc-display text-xl font-bold mb-4">If You Liked This</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {related.map((m) => <MovieCard key={m.id} movie={m} reviews={reviews} onOpen={openMovie} />)}
          </div>
        </section>
      )}

      {showSubmit && (
        <SubmitReviewModal
          movie={movie}
          role={role}
          deviceId={deviceId}
          anonReviewedMovies={anonReviewedMovies}
          setAnonReviewedMovies={setAnonReviewedMovies}
          onClose={() => setShowSubmit(false)}
          onPublish={(review) => setReviews((prev) => [...prev, review])}
          onFlag={(review, reason) => {
            setReviews((prev) => [...prev, review]);
            setModerationQueue((prev) => [
              ...prev,
              { id: uid("mod"), reviewId: review.id, movieId: movie.id, reason, snippet: review.text.slice(0, 90), createdAt: new Date().toISOString() },
            ]);
          }}
        />
      )}
      {showPolicy && <ModerationPolicyModal onClose={() => setShowPolicy(false)} />}
    </div>
  );
}

function SpoilerText({ text }) {
  const [show, setShow] = useState(false);
  if (show) return <span>{text}</span>;
  return (
    <button onClick={() => setShow(true)} className="cc-bg-sand rounded-lg px-3 py-2 text-xs font-semibold cc-focus w-full text-left">
      ⚠️ Contains spoilers — tap to reveal
    </button>
  );
}

function ModerationPolicyModal({ onClose }) {
  return (
    <Modal title="Moderation Policy" onClose={onClose}>
      <div className="text-sm space-y-3 leading-relaxed">
        <p>CineCircle reviews a piece of community content before removal for any of the following:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Harassment, hate speech, or targeted insults directed at cast, crew, or other users.</li>
          <li>Spam, promotional links, or repeated low-effort submissions.</li>
          <li>Reviews reported multiple times by the community pending an editor's check.</li>
          <li>Content that violates copyright, such as pasted excerpts from other outlets.</li>
        </ul>
        <p className="cc-text-muted text-xs">
          Reviews flagged automatically go to our moderation queue rather than publishing immediately. An editor,
          critic, or admin approves or removes each item by hand.
        </p>
      </div>
    </Modal>
  );
}

function SubmitReviewModal({ movie, role, deviceId, anonReviewedMovies, setAnonReviewedMovies, onClose, onPublish, onFlag }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [postAs, setPostAs] = useState(role === "reader" ? "anon" : "self");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  const alreadyAnon = anonReviewedMovies.includes(movie.id);
  const canPostAsSelf = role !== "reader";

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (rating === 0) {
      setError("Please choose a star rating.");
      return;
    }
    if (text.length > 0 && (text.length < 20 || text.length > 1000)) {
      setError("Written reviews must be between 20 and 1000 characters — or leave it blank.");
      return;
    }
    if (postAs === "anon" && alreadyAnon) {
      setError("You've already left an anonymous review for this title from this device.");
      return;
    }
    if (postAs === "anon") {
      setVerifying(true);
      // Simulated bot check. REAL INFRA: swap for a real CAPTCHA / device
      // attestation call before publishing.
      setTimeout(() => finalize(), 1400);
    } else {
      finalize();
    }
  }

  function finalize() {
    const scan = scanContent(text);
    const base = {
      id: uid("rev"),
      movieId: movie.id,
      rating,
      text,
      spoiler,
      date: new Date().toISOString().slice(0, 10),
      upvotes: 0,
      reports: 0,
    };
    let review;
    if (postAs === "anon") {
      review = { ...base, author: null, verified: false, deviceId, status: scan.flagged ? "pending" : "published" };
      setAnonReviewedMovies((prev) => Array.from(new Set([...prev, movie.id])));
    } else {
      review = { ...base, author: "CineFan_Priya", verified: true, joinDate: "2024-02-11", reviewCount: 39, status: scan.flagged ? "pending" : "published" };
    }
    if (scan.flagged) onFlag(review, scan.reason);
    else onPublish(review);
    setVerifying(false);
    onClose();
  }

  return (
    <Modal title={`Review ${movie.title}`} onClose={onClose}>
      {verifying ? (
        <div className="py-10 text-center text-sm">
          <div className="w-8 h-8 border-4 border-t-transparent rounded-full mx-auto mb-4 cc-spin" style={{ borderColor: "var(--pink)", borderTopColor: "transparent" }} />
          Verifying you're human…
          <p className="text-xs cc-text-muted mt-2">(Simulated check — a real deployment would run an actual CAPTCHA here.)</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="text-xs font-semibold mb-1">Your rating</p>
            <StarInput value={rating} onChange={setRating} />
          </div>
          <div>
            <p className="text-xs font-semibold mb-1">Your review (optional)</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="What stood out to you? (20–1000 characters if you write one)"
              className="w-full cc-bg-sand rounded-xl p-3 text-sm cc-focus resize-none"
            />
            <p className="text-xs cc-text-muted text-right mt-1">{text.length}/1000</p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} />
            Contains spoilers
          </label>
          <div>
            <p className="text-xs font-semibold mb-2">Post as</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canPostAsSelf}
                onClick={() => setPostAs("self")}
                className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold cc-focus ${postAs === "self" ? "cc-bg-pink text-white" : "cc-bg-sand"} ${!canPostAsSelf ? "opacity-40" : ""}`}
              >
                CineFan_Priya (you)
              </button>
              <button
                type="button"
                onClick={() => setPostAs("anon")}
                className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold cc-focus ${postAs === "anon" ? "cc-bg-pink text-white" : "cc-bg-sand"}`}
              >
                Post anonymously
              </button>
            </div>
            {!canPostAsSelf && <p className="text-xs cc-text-muted mt-1">Switch role to "Verified User" in the top bar to post under a name.</p>}
            {postAs === "anon" && alreadyAnon && <p className="text-xs text-red-500 mt-1">This device already left an anonymous review here.</p>}
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" className="cc-btn-primary rounded-xl px-4 py-2.5 text-sm w-full cc-focus">Publish review</button>
        </form>
      )}
    </Modal>
  );
}

/* ------------------------------ Critic profile -------------------------------- */
function CriticProfile({ criticId, critics, movies, setView }) {
  const critic = critics.find((c) => c.id === criticId);
  const criticMovies = movies.filter((m) => m.criticId === criticId).sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-4">
        <img src={critic.photo} alt={critic.name} className="w-20 h-20 rounded-full object-cover cc-border" />
        <div>
          <h1 className="cc-display text-2xl font-extrabold">{critic.name}</h1>
          <p className="text-sm cc-text-pink font-semibold">{critic.specialty}</p>
          <p className="text-xs cc-text-muted">{critic.twitter}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed cc-bg-sand rounded-2xl p-4">{critic.bio}</p>
      <h2 className="cc-display text-lg font-bold">Review Archive</h2>
      <div className="space-y-3">
        {criticMovies.map((m) => (
          <button key={m.id} onClick={() => setView({ name: "review", movieId: m.id })} className="w-full text-left flex items-center gap-4 cc-bg-card cc-border rounded-2xl p-3 cc-focus">
            <img src={m.poster} alt="" className="w-12 h-16 object-cover rounded-lg" />
            <div className="flex-1">
              <p className="font-semibold text-sm">{m.title}</p>
              <p className="text-xs cc-text-muted">{fmtDate(m.releaseDate)}</p>
            </div>
            <Stars value={m.criticRating} size="text-sm" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Collection -------------------------------- */
function CollectionPage({ collectionId, movies, reviews, openMovie }) {
  const col = COLLECTIONS.find((c) => c.id === collectionId);
  const [order, setOrder] = useState("editor");
  const titles = col.movieIds.map((id) => movies.find((m) => m.id === id));
  const sorted =
    order === "editor"
      ? titles
      : [...titles].sort((a, b) => {
          const sa = communityScore(reviews.filter((r) => r.movieId === a.id)).avg || 0;
          const sb = communityScore(reviews.filter((r) => r.movieId === b.id)).avg || 0;
          return sb - sa;
        });
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="cc-bg-blush rounded-2xl p-6">
        <h1 className="cc-display text-2xl font-extrabold cc-text-pink">{col.title}</h1>
        <p className="text-sm mt-2">{col.blurb}</p>
      </div>
      <div className="flex gap-2">
        <button onClick={() => setOrder("editor")} className={`px-4 py-2 rounded-full text-sm font-semibold cc-focus ${order === "editor" ? "cc-bg-pink text-white" : "cc-bg-sand"}`}>Editor's Picks</button>
        <button onClick={() => setOrder("community")} className={`px-4 py-2 rounded-full text-sm font-semibold cc-focus ${order === "community" ? "cc-bg-pink text-white" : "cc-bg-sand"}`}>Community Ranked</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        {sorted.map((m) => <MovieCard key={m.id} movie={m} reviews={reviews} onOpen={openMovie} />)}
      </div>
    </div>
  );
}

/* ------------------------------ CMS -------------------------------- */
function CMSDashboard({ role, movies, setMovies, articles, setArticles, videos, setVideos, podcast, setPodcast, critics, reviews, setReviews, moderationQueue, setModerationQueue }) {
  const [tab, setTab] = useState("moderation");
  const tabs = [
    { key: "moderation", label: `Moderation (${moderationQueue.length})` },
    { key: "articles", label: "Articles" },
    { key: "movies", label: "Movies" },
    { key: "media", label: "Videos & Podcast" },
    { key: "bylines", label: "Bylines" },
  ];

  function approve(item) {
    setReviews((prev) => prev.map((r) => (r.id === item.reviewId ? { ...r, status: "published" } : r)));
    setModerationQueue((prev) => prev.filter((m) => m.id !== item.id));
  }
  function removeItem(item) {
    setReviews((prev) => prev.map((r) => (r.id === item.reviewId ? { ...r, status: "removed" } : r)));
    setModerationQueue((prev) => prev.filter((m) => m.id !== item.id));
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="cc-display text-2xl font-extrabold">CMS Dashboard</h1>
        <p className="text-sm cc-text-muted">Simulated for role: <span className="cc-mono cc-text-pink font-semibold">{role}</span></p>
      </div>
      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 rounded-full text-sm font-semibold cc-focus ${tab === t.key ? "cc-bg-blue text-white" : "cc-bg-sand"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "moderation" && (
        <div className="space-y-3">
          {moderationQueue.length === 0 && <p className="cc-text-muted text-sm">Queue is clear — nothing pending review.</p>}
          {moderationQueue.map((item) => {
            const review = reviews.find((r) => r.id === item.reviewId);
            const movie = movies.find((m) => m.id === item.movieId);
            return (
              <div key={item.id} className="cc-bg-card cc-border rounded-2xl p-4">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <p className="text-sm font-semibold">{movie?.title}</p>
                    <p className="text-xs cc-text-muted">Reason: {item.reason}</p>
                    <p className="text-sm mt-2 italic">"{item.snippet}{item.snippet?.length >= 90 ? "…" : ""}"</p>
                    {review && <p className="text-xs cc-text-muted mt-1">By {review.verified ? review.author : "Anonymous"} · {review.rating}★</p>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => approve(item)} className="cc-btn-primary rounded-lg px-3 py-1.5 text-xs cc-focus">Approve</button>
                    <button onClick={() => removeItem(item)} className="cc-btn-outline rounded-lg px-3 py-1.5 text-xs cc-focus">Remove</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "articles" && <ArticleEditor articles={articles} setArticles={setArticles} />}
      {tab === "movies" && <MovieEditor movies={movies} setMovies={setMovies} />}
      {tab === "media" && <MediaEditor videos={videos} setVideos={setVideos} podcast={podcast} setPodcast={setPodcast} />}
      {tab === "bylines" && <BylineEditor movies={movies} setMovies={setMovies} critics={critics} />}
    </div>
  );
}

function emptyArticle() {
  return { id: uid("art"), title: "", body: "", cover: "https://picsum.photos/seed/" + uid("s") + "/700/420", category: "analysis", tags: "", status: "draft" };
}

function ArticleEditor({ articles, setArticles }) {
  const [draft, setDraft] = useState(emptyArticle());
  const [editingId, setEditingId] = useState(null);

  function save() {
    if (!draft.title.trim()) return;
    const tags = typeof draft.tags === "string" ? draft.tags.split(",").map((t) => t.trim()).filter(Boolean) : draft.tags;
    if (editingId) {
      setArticles((prev) => prev.map((a) => (a.id === editingId ? { ...draft, tags } : a)));
    } else {
      setArticles((prev) => [...prev, { ...draft, tags, author: "Editorial Team", date: new Date().toISOString().slice(0, 10) }]);
    }
    setDraft(emptyArticle());
    setEditingId(null);
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="cc-bg-card cc-border rounded-2xl p-5 space-y-3">
        <p className="font-semibold text-sm">{editingId ? "Edit article" : "New article"}</p>
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder="Body" rows={4} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus resize-none" />
        <input value={draft.cover} onChange={(e) => setDraft({ ...draft, cover: e.target.value })} placeholder="Cover image URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <div className="flex gap-2">
          <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="cc-bg-sand rounded-lg p-2 text-sm cc-focus flex-1">
            <option value="analysis">Analysis</option>
            <option value="feature">Feature</option>
            <option value="news">News</option>
          </select>
          <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className="cc-bg-sand rounded-lg p-2 text-sm cc-focus flex-1">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder="Tags (comma separated)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <div className="flex gap-2">
          <button onClick={save} className="cc-btn-primary rounded-lg px-4 py-2 text-sm cc-focus">{editingId ? "Save changes" : "Create article"}</button>
          {editingId && <button onClick={() => { setDraft(emptyArticle()); setEditingId(null); }} className="cc-btn-ghost rounded-lg px-4 py-2 text-sm cc-focus">Cancel</button>}
        </div>
      </div>
      <div className="space-y-2">
        {articles.map((a) => (
          <div key={a.id} className="cc-bg-card cc-border rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">{a.title || "(untitled)"}</p>
              <p className="text-xs cc-text-muted">{a.status} · {a.category}</p>
            </div>
            <button
              onClick={() => { setDraft({ ...a, tags: Array.isArray(a.tags) ? a.tags.join(", ") : a.tags }); setEditingId(a.id); }}
              className="cc-btn-outline rounded-lg px-3 py-1 text-xs cc-focus"
            >
              Edit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function emptyMovie() {
  return { id: uid("mv"), title: "", type: "movie", releaseDate: "", runtime: "", genres: "", platforms: "", poster: "https://picsum.photos/seed/" + uid("p") + "/500/750", trailerUrl: "", synopsis: "", cast: "", crew: "", criticId: "", criticRating: 0, criticText: "", criticSpoilers: false };
}

function MovieEditor({ movies, setMovies }) {
  const [draft, setDraft] = useState(emptyMovie());

  function save() {
    if (!draft.title.trim()) return;
    const toArr = (v) => (typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : v);
    setMovies((prev) => [
      ...prev,
      { ...draft, genres: toArr(draft.genres), platforms: toArr(draft.platforms), cast: toArr(draft.cast), crew: toArr(draft.crew), criticRating: parseFloat(draft.criticRating) || 0, runtime: parseInt(draft.runtime) || 0 },
    ]);
    setDraft(emptyMovie());
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="cc-bg-card cc-border rounded-2xl p-5 space-y-3">
        <p className="font-semibold text-sm">Add movie / series entry</p>
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <div className="flex gap-2">
          <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })} className="cc-bg-sand rounded-lg p-2 text-sm cc-focus flex-1">
            <option value="movie">Movie</option>
            <option value="series">Series</option>
          </select>
          <input type="date" value={draft.releaseDate} onChange={(e) => setDraft({ ...draft, releaseDate: e.target.value })} className="cc-bg-sand rounded-lg p-2 text-sm cc-focus flex-1" />
          <input type="number" value={draft.runtime} onChange={(e) => setDraft({ ...draft, runtime: e.target.value })} placeholder="Runtime (min)" className="cc-bg-sand rounded-lg p-2 text-sm cc-focus w-28" />
        </div>
        <input value={draft.poster} onChange={(e) => setDraft({ ...draft, poster: e.target.value })} placeholder="Poster image URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={draft.trailerUrl} onChange={(e) => setDraft({ ...draft, trailerUrl: e.target.value })} placeholder="Trailer URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <textarea value={draft.synopsis} onChange={(e) => setDraft({ ...draft, synopsis: e.target.value })} placeholder="Synopsis" rows={2} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus resize-none" />
        <input value={draft.genres} onChange={(e) => setDraft({ ...draft, genres: e.target.value })} placeholder="Genre tags (comma separated)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={draft.platforms} onChange={(e) => setDraft({ ...draft, platforms: e.target.value })} placeholder="Streaming platforms (comma separated)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={draft.cast} onChange={(e) => setDraft({ ...draft, cast: e.target.value })} placeholder="Cast (comma separated)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={draft.crew} onChange={(e) => setDraft({ ...draft, crew: e.target.value })} placeholder="Crew (comma separated)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <button onClick={save} className="cc-btn-primary rounded-lg px-4 py-2 text-sm cc-focus">Add entry</button>
      </div>
      <div className="space-y-2">
        {movies.map((m) => (
          <div key={m.id} className="cc-bg-card cc-border rounded-xl p-3 flex items-center gap-3">
            <img src={m.poster} alt="" className="w-10 h-14 object-cover rounded" />
            <div>
              <p className="text-sm font-semibold">{m.title}</p>
              <p className="text-xs cc-text-muted">{m.type} · {m.releaseDate}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MediaEditor({ videos, setVideos, podcast, setPodcast }) {
  const [video, setVideo] = useState({ title: "", description: "", mediaUrl: "", thumbnail: "https://picsum.photos/seed/" + uid("v") + "/500/300", category: "Video Essay" });
  const [episode, setEpisode] = useState({ title: "", description: "", mediaUrl: "", duration: "" });

  function addVideo() {
    if (!video.title.trim()) return;
    setVideos((prev) => [...prev, { ...video, id: uid("vid"), date: new Date().toISOString().slice(0, 10) }]);
    setVideo({ title: "", description: "", mediaUrl: "", thumbnail: "https://picsum.photos/seed/" + uid("v") + "/500/300", category: "Video Essay" });
  }
  function addEpisode() {
    if (!episode.title.trim()) return;
    setPodcast((prev) => ({ ...prev, episodes: [...prev.episodes, { ...episode, id: uid("ep"), date: new Date().toISOString().slice(0, 10) }] }));
    setEpisode({ title: "", description: "", mediaUrl: "", duration: "" });
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="cc-bg-card cc-border rounded-2xl p-5 space-y-3">
        <p className="font-semibold text-sm">Add video</p>
        <input value={video.title} onChange={(e) => setVideo({ ...video, title: e.target.value })} placeholder="Title" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <textarea value={video.description} onChange={(e) => setVideo({ ...video, description: e.target.value })} placeholder="Description" rows={2} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus resize-none" />
        <input value={video.mediaUrl} onChange={(e) => setVideo({ ...video, mediaUrl: e.target.value })} placeholder="Media URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={video.thumbnail} onChange={(e) => setVideo({ ...video, thumbnail: e.target.value })} placeholder="Thumbnail URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <button onClick={addVideo} className="cc-btn-primary rounded-lg px-4 py-2 text-sm cc-focus">Add video</button>
        <div className="space-y-1 pt-2">
          {videos.map((v) => <p key={v.id} className="text-xs cc-text-muted">• {v.title}</p>)}
        </div>
      </div>
      <div className="cc-bg-card cc-border rounded-2xl p-5 space-y-3">
        <p className="font-semibold text-sm">Add podcast episode — {podcast.name}</p>
        <input value={episode.title} onChange={(e) => setEpisode({ ...episode, title: e.target.value })} placeholder="Episode title" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <textarea value={episode.description} onChange={(e) => setEpisode({ ...episode, description: e.target.value })} placeholder="Description" rows={2} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus resize-none" />
        <input value={episode.mediaUrl} onChange={(e) => setEpisode({ ...episode, mediaUrl: e.target.value })} placeholder="Media URL" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <input value={episode.duration} onChange={(e) => setEpisode({ ...episode, duration: e.target.value })} placeholder="Duration (e.g. 45 min)" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
        <button onClick={addEpisode} className="cc-btn-primary rounded-lg px-4 py-2 text-sm cc-focus">Add episode</button>
        <div className="space-y-1 pt-2">
          {podcast.episodes.map((e) => <p key={e.id} className="text-xs cc-text-muted">• {e.title}</p>)}
        </div>
      </div>
    </div>
  );
}

function BylineEditor({ movies, setMovies, critics }) {
  const [movieId, setMovieId] = useState(movies[0]?.id || "");
  const movie = movies.find((m) => m.id === movieId);
  const [criticId, setCriticId] = useState(movie?.criticId || "");
  const [rating, setRating] = useState(movie?.criticRating || 0);
  const [text, setText] = useState(movie?.criticText || "");

  useEffect(() => {
    const m = movies.find((mm) => mm.id === movieId);
    setCriticId(m?.criticId || "");
    setRating(m?.criticRating || 0);
    setText(m?.criticText || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  function save() {
    setMovies((prev) => prev.map((m) => (m.id === movieId ? { ...m, criticId, criticRating: parseFloat(rating) || 0, criticText: text } : m)));
  }

  return (
    <div className="cc-bg-card cc-border rounded-2xl p-5 space-y-3 max-w-xl">
      <p className="font-semibold text-sm">Assign critic byline</p>
      <select value={movieId} onChange={(e) => setMovieId(e.target.value)} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus">
        {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
      </select>
      <select value={criticId} onChange={(e) => setCriticId(e.target.value)} className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus">
        <option value="">— choose critic —</option>
        {critics.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <div>
        <p className="text-xs font-semibold mb-1">Critic rating</p>
        <input type="number" min="0" max="5" step="0.5" value={rating} onChange={(e) => setRating(e.target.value)} className="w-24 cc-bg-sand rounded-lg p-2 text-sm cc-focus" />
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Critic review text" className="w-full cc-bg-sand rounded-lg p-2 text-sm cc-focus resize-none" />
      <button onClick={save} className="cc-btn-primary rounded-lg px-4 py-2 text-sm cc-focus">Save byline</button>
    </div>
  );
}

/* ------------------------------ Mini player -------------------------------- */
function MiniPlayer({ media, onClose, onTogglePlay, playing }) {
  if (!media) return null;
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 cc-bg-card cc-border-t">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <button onClick={onTogglePlay} className="cc-bg-pink text-white w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 cc-focus">
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">{media.title}</p>
          <p className="text-xs cc-text-muted">{playing ? "Playing…" : "Paused"} · {media.type === "video" ? "Video" : "Podcast"}</p>
        </div>
        <div className="hidden sm:block w-40 h-1.5 rounded-full cc-bg-sand overflow-hidden">
          <div className={`h-full cc-bg-pink ${playing ? "animate-pulse" : ""}`} style={{ width: "35%" }} />
        </div>
        <button onClick={onClose} className="cc-btn-ghost cc-focus rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">✕</button>
      </div>
    </div>
  );
}

/* ------------------------------ Media strip on Home ------------------------------ */
function MediaStrip({ videos, podcast, playMedia }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-4 -mt-4">
      <div className="cc-bg-sand rounded-2xl p-4 flex gap-4 overflow-x-auto cc-scroll">
        {videos.map((v) => (
          <button key={v.id} onClick={() => playMedia({ type: "video", title: v.title, url: v.mediaUrl })} className="flex-shrink-0 w-40 text-left cc-focus">
            <img src={v.thumbnail} alt="" className="w-full h-24 object-cover rounded-lg" />
            <p className="text-xs font-semibold mt-1 line-clamp-2">{v.title}</p>
          </button>
        ))}
        {podcast.episodes.map((e) => (
          <button key={e.id} onClick={() => playMedia({ type: "podcast", title: `${podcast.name} — ${e.title}`, url: e.mediaUrl })} className="flex-shrink-0 w-40 text-left cc-focus">
            <img src={podcast.cover} alt="" className="w-full h-24 object-cover rounded-lg" />
            <p className="text-xs font-semibold mt-1 line-clamp-2">{e.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ App shell -------------------------------- */
export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [role, setRole] = useState("reader");
  const [dark, setDark] = useState(false);
  const [view, setView] = useState({ name: "home" });

  const [movies, setMovies] = useState(MOVIES);
  const [reviews, setReviews] = useState(SEED_REVIEWS);
  const [articles, setArticles] = useState(ARTICLES);
  const [videos, setVideos] = useState(VIDEOS);
  const [podcast, setPodcast] = useState(PODCAST);
  const [moderationQueue, setModerationQueue] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [anonReviewedMovies, setAnonReviewedMovies] = useState([]);

  const [media, setMedia] = useState(null);
  const [playing, setPlaying] = useState(false);

  // Load persisted state
  useEffect(() => {
    (async () => {
      try {
        const keys = ["movies", "reviews", "articles", "videos", "podcast", "moderationQueue", "deviceId", "anonReviewedMovies"];
        const results = await Promise.all(
          keys.map(async (k) => {
            try {
              const r = await window.storage.get(k, false);
              return [k, r ? JSON.parse(r.value) : null];
            } catch {
              return [k, null];
            }
          })
        );
        const map = Object.fromEntries(results);
        if (map.movies) setMovies(map.movies);
        if (map.reviews) setReviews(map.reviews);
        if (map.articles) setArticles(map.articles);
        if (map.videos) setVideos(map.videos);
        if (map.podcast) setPodcast(map.podcast);
        if (map.moderationQueue) setModerationQueue(map.moderationQueue);
        if (map.anonReviewedMovies) setAnonReviewedMovies(map.anonReviewedMovies);
        // REAL INFRA: a production build would fingerprint via IP/device
        // signals server-side. Here we just persist a random client id.
        if (map.deviceId) {
          setDeviceId(map.deviceId);
        } else {
          const newId = uid("device");
          setDeviceId(newId);
          try { await window.storage.set("deviceId", JSON.stringify(newId), false); } catch {}
        }
      } catch {
        setDeviceId(uid("device"));
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Persist on change (skip until initial load completes)
  useEffect(() => { if (loaded) window.storage.set("movies", JSON.stringify(movies), false).catch(() => {}); }, [movies, loaded]);
  useEffect(() => { if (loaded) window.storage.set("reviews", JSON.stringify(reviews), false).catch(() => {}); }, [reviews, loaded]);
  useEffect(() => { if (loaded) window.storage.set("articles", JSON.stringify(articles), false).catch(() => {}); }, [articles, loaded]);
  useEffect(() => { if (loaded) window.storage.set("videos", JSON.stringify(videos), false).catch(() => {}); }, [videos, loaded]);
  useEffect(() => { if (loaded) window.storage.set("podcast", JSON.stringify(podcast), false).catch(() => {}); }, [podcast, loaded]);
  useEffect(() => { if (loaded) window.storage.set("moderationQueue", JSON.stringify(moderationQueue), false).catch(() => {}); }, [moderationQueue, loaded]);
  useEffect(() => { if (loaded) window.storage.set("anonReviewedMovies", JSON.stringify(anonReviewedMovies), false).catch(() => {}); }, [anonReviewedMovies, loaded]);

  function playMedia(m) {
    setMedia(m);
    setPlaying(true);
  }

  const openMovie = (id) => setView({ name: "review", movieId: id });
  const openCritic = (id) => setView({ name: "critic", criticId: id });
  const openCollection = (id) => setView({ name: "collection", collectionId: id });

  let body;
  if (view.name === "home") {
    body = (
      <>
        <Home movies={movies} reviews={reviews} articles={articles} setView={setView} openMovie={openMovie} openCollection={openCollection} playMedia={playMedia} />
        <MediaStrip videos={videos} podcast={podcast} playMedia={playMedia} />
      </>
    );
  } else if (view.name === "recommendations") {
    body = <Recommendations movies={movies} reviews={reviews} openMovie={openMovie} openCollection={openCollection} />;
  } else if (view.name === "reviews") {
    body = <ReviewsListing movies={movies} reviews={reviews} openMovie={openMovie} />;
  } else if (view.name === "analysis") {
    body = <MovieAnalysis articles={articles} articleId={view.articleId} setView={setView} />;
  } else if (view.name === "newreleases") {
    body = <NewReleases movies={movies} reviews={reviews} openMovie={openMovie} />;
  } else if (view.name === "review") {
    body = (
      <ReviewPage
        movieId={view.movieId}
        movies={movies}
        reviews={reviews}
        critics={CRITICS}
        setReviews={setReviews}
        setModerationQueue={setModerationQueue}
        role={role}
        deviceId={deviceId}
        anonReviewedMovies={anonReviewedMovies}
        setAnonReviewedMovies={setAnonReviewedMovies}
        openMovie={openMovie}
        openCritic={openCritic}
        setView={setView}
        playMedia={playMedia}
      />
    );
  } else if (view.name === "critic") {
    body = <CriticProfile criticId={view.criticId} critics={CRITICS} movies={movies} setView={setView} />;
  } else if (view.name === "collection") {
    body = <CollectionPage collectionId={view.collectionId} movies={movies} reviews={reviews} openMovie={openMovie} />;
  } else if (view.name === "cms") {
    body = (
      <CMSDashboard
        role={role}
        movies={movies}
        setMovies={setMovies}
        articles={articles}
        setArticles={setArticles}
        videos={videos}
        setVideos={setVideos}
        podcast={podcast}
        setPodcast={setPodcast}
        critics={CRITICS}
        reviews={reviews}
        setReviews={setReviews}
        moderationQueue={moderationQueue}
        setModerationQueue={setModerationQueue}
      />
    );
  }

  return (
    <div className={`cc-root ${dark ? "dark" : ""}`}>
      <style>{STYLES}</style>
      <TopNav view={view} setView={setView} role={role} setRole={setRole} dark={dark} setDark={setDark} />
      <div className={media ? "pb-16" : ""}>{body}</div>
      <footer className="cc-border-t mt-8 py-6 text-center text-xs cc-text-muted">
        CineCircle — a front-end prototype. All content is placeholder/demo data.
      </footer>
      <MiniPlayer media={media} playing={playing} onTogglePlay={() => setPlaying((p) => !p)} onClose={() => { setMedia(null); setPlaying(false); }} />
    </div>
  );
}
