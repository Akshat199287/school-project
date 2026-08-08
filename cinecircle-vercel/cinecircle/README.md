# CineCircle

A front-end prototype of a movie/series review and entertainment hub, built with React + Vite + Tailwind CSS.

This is a **client-side demo**: the CMS, moderation queue, and community scoring are all simulated in the browser, and data is stored in `localStorage` (see `src/lib/storage.js`) rather than a real database. See the `REAL INFRA:` comments in `src/App.jsx` for where production systems would plug in.

## Run it locally

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Deploy to Vercel

A `vercel.json` is already included, so Vercel knows exactly how to build this project. Pick whichever option is easier for you.

### Option A — Vercel CLI (fastest, no Git required)

1. Install the CLI once, if you don't have it:
   ```bash
   npm install -g vercel
   ```
2. From inside this project folder, run:
   ```bash
   vercel
   ```
   Log in when prompted, accept the detected settings (Framework: Vite, Build: `npm run build`, Output: `dist`), and it deploys to a preview URL immediately.
3. When you're happy with it, ship it to your production URL:
   ```bash
   vercel --prod
   ```

### Option B — Connect a Git repo (recommended for ongoing updates)

1. Push this folder to a new GitHub (or GitLab/Bitbucket) repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repository.
3. Vercel will auto-detect the Vite framework and the settings from `vercel.json` (`npm run build`, output `dist`) — you shouldn't need to change anything. Click **Deploy**.
4. You'll get a live `*.vercel.app` URL. Every future push to your main branch redeploys automatically, and pull requests get their own preview URLs.

### Custom domain (optional)

Once deployed, go to your project in the Vercel dashboard → **Settings → Domains** → add your domain, then follow the DNS instructions it gives you (an A/CNAME record at your registrar, or a one-click connection if the domain is already on Vercel's nameservers).

### Deploying to Cloudflare Pages instead

If you'd rather use Cloudflare Pages: push this folder to Git, connect it in **Workers & Pages → Create → Pages → Connect to Git**, and set build command `npm run build` / output directory `dist` — the same `dist` build works on either platform.

## What's simulated vs. real

| Feature | Status |
|---|---|
| Browsing, filtering, review pages, CMS UI | Fully functional |
| Data persistence | Real, but per-browser only (`localStorage`) |
| Login / roles | Simulated via a role-switcher dropdown, no real accounts |
| Anonymous review rate-limiting | Simulated via a random ID stored in `localStorage` |
| CAPTCHA / bot check | Simulated with a timed spinner |
| Profanity/spam filter | Simple client-side word-list match |
| Media playback | Placeholder — the mini-player shows state but doesn't stream real audio/video |

To turn this into a real multi-user product, swap `src/lib/storage.js` for calls to a real backend (Supabase, Firebase, your own API) and add real authentication — see the app's in-chat conversation history for a fuller checklist.
