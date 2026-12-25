# emotion-agency-clone — full runtime mirror

A complete, same-to-same mirror of **[emotion-agency.com](https://emotion-agency.com/)** — the award-winning design & engineering studio led by Roman Stets and Leonid Kostetskyi.

This is **not a redesign or rebuild**: the deployed Nuxt 3 build (SSR HTML, runtime entry, every lazily-loaded JS chunk, CSS, fonts, custom glyph binaries, Three.js GLB models, KTX2/Basis/Draco transcoders, workers, audio, video, images and Nuxt payloads) was downloaded and is served locally exactly as the live site runs it — so the original WebGL worlds, shaders, motion, sound and client-side page transitions all work offline.

Repository: **https://github.com/aetheranimelore-creator/emotion-agency-clone**

## Run

```bash
node server.mjs          # http://localhost:3001
# or
pnpm start               # same thing (no dependencies to install)
PORT=8080 node server.mjs
```

Node 18+ is the only requirement. The Dayeon clone on port 3000 is untouched; this one runs on **3001**.

## Pages (all 24 routes from the original sitemap)

| Route | What's in it |
|---|---|
| `/` | Home — Three.js storytelling experience: floating mountain, office/duck/chair/"e" models, instanced grass, reflective water, falling leaves, custom glyph text, scroll scenes, ambient audio |
| `/about` | About the studio: founders, team, gradient reel, approach, values, awards, FAQ |
| `/projects` | Work index — all case studies with cover art and hover previews (including cover videos) |
| `/contact` | Project enquiry form (service, budget, name, email, details, file attachment) with validation and WebGL backdrop |
| `/projects/premotio` | premotio — SaaS case study (Express, Supabase, Nuxt 4) |
| `/projects/e-promo` | E Promo — web studio case study (GSAP, Nuxt 3, Three.js) |
| `/projects/sofia-shcherbak` | Sofia Shcherbak — photography case study (GSAP, Nuxt 3, Three.js) |
| `/projects/flashform` | Flashform — SaaS case study (GSAP, Nuxt 3, Three.js) |
| `/projects/relive-by-coco` | Relive by Coco — e-commerce case study (GSAP, Nuxt 3, Shopify) |
| `/projects/smp-fnnc` | smp fnnc. — SaaS case study (Nuxt 3, Express.js) |
| `/projects/ksh-design` | Ksh Design — architecture case study (GSAP, Nuxt 4, Storyblok) |
| `/projects/techeters` | Techeters — marketing case study (GSAP, Nuxt 2, WebGL) |
| `/projects/aura` | Aura — Web3 case study (Nuxt 2, Three.js, BrightID) |
| `/projects/kairos` | Kairos Capital — fintech case study (GSAP, Nuxt 3, Storyblok) |
| `/projects/ai-tools` | AI Tools — AI case study (GSAP, Nuxt 3) |
| `/projects/luxstamp` | LuxStamp — e-commerce case study (GSAP, React.js) |
| `/projects/gamemarket` | Gamemarket — SaaS case study (Nuxt 4, Express.js, Nuxt UI) |
| `/projects/ktl` | TK KTL — logistics case study (GSAP, Highway.js, WordPress) |
| `/projects/safe-haven` | Safe Haven — fintech case study (GSAP, Nuxt 2) |
| `/projects/leonid-kostetskyi` | Leonid Kostetskyi — design case study (GSAP, Nuxt 2, OGL) |
| `/projects/icsmt` | ICSMT™ — beauty case study (GSAP, Nuxt 2) |
| `/legal/cookie-policy` | Cookie Policy |
| `/legal/privacy-policy` | Privacy Policy |
| `/legal/terms-of-service` | Terms of Service |

Unknown URLs return the site's own 404 page with HTTP **404** (`404 — Emotion`). Trailing-slash page URLs 308-redirect to the canonical clean URL.

## What was mirrored

- **24 SSR HTML pages** in `pages/` (served through clean routes by `server.mjs`).
- **`site/_nuxt/`** — the full build: entry `Co_V0OD2.js`, all recursively imported page/component chunks, CSS, build manifest (`builds/latest.json` + `builds/meta/f23dc372-61f5-484d-aa40-fb17864bd67a.json`), workers (`treeWorker`, `particleWorker`, `sqlite3`), Basis/Draco transcoders, leaf texture, etc.
- **`site/projects/<slug>/_payload.json`** — all 17 prerendered Nuxt payloads so client-side navigation to case studies fetches local data.
- **`site/_vercel_cache/`** — all **469** Vercel Image Optimization variants (600/1024/1200/1440/1920/2880/3840 w) referenced by the pages, plus `index.json` mapping.
- **`site/cases/`** — every case-study medium: original MP4/WebM clips, images, posters (~318 MB).
- **`site/projects/`** — project covers and thumbs, two home preview videos.
- **`site/models/`, `site/grass_text/`, `site/water*`, `site/noise.jpg`, `site/basis/`** — 3D models, awarded GLBs, KTX2 textures, floor material maps and transcoders for the WebGL scenes.
- **`site/audio/`** — background music (main, projects, lofi loop) and UI effects in MP3 + WebM.
- **`site/fonts/`, `site/_glyphs/`** — PP Neue Montreal, IBM Plex Mono, Emotion Serif (incl. italic) and the three custom glyph `.bin` files.
- **`site/about/`, `site/meta/`, `site/favicon.*`, `site/site.webmanifest`, `site/robots.txt`, `site/sitemap.xml`** — team/founder photos, gradient video, OG images, icons, manifest, crawler files.
- **`site/__nuxt_content/`** — the three Nuxt Content SQL dumps served by the live site.

## Local additions (the only non-original files)

`server.mjs` is a zero-dependency Node HTTP server. It does not alter any mirrored HTML/JS/CSS:

- Clean page routes → matching HTML in `pages/`; 404 fallback uses `pages/404.html` with status 404.
- Static asset serving with correct MIME types (`.wasm`, `.glb`, `.ktx2`, `.webm`, `.woff2`, `.bin`…), path-traversal guard, ETag/304 and `HEAD`.
- **Byte-range (`206 Partial Content`)** for video/audio seeking; `416` for invalid ranges.
- **`/_vercel/image?url=…&w=…&q=82`** → resolves to a cached local variant (`site/_vercel_cache/`), falls back to the closest width or the mirrored original so dynamically built optimizer URLs (e.g. hover previews) also load.
- **`/api/_nuxt_icon/lucide`** → bundled SVG data for the four Lucide icons used by the site (`corner-right-down`, `paperclip`, `upload`, `x`).
- **Backend APIs stubbed with `503`** so nothing is sent to the real Emotion Agency backend:
  - `POST /api/contact` and `POST /api/contact/upload` — contact form shows its normal error state ("Couldn't send — please try again"). Use the real site or email `hello@emotion-agency.com` to actually contact the studio.
  - `HEAD/POST /api/tts/speak` — voice-over is disabled.
  - `HEAD/POST /api/claude/chat` — live Claude chat is disabled; the site's own HEAD probe falls back to its built-in canned guide.

## Structure

```
emotion-agency-clone/
├── server.mjs              # zero-dependency local server (port 3001)
├── package.json
├── pages/                  # 24 mirrored SSR HTML documents + 404
│   ├── index.html, about.html, projects.html, contact.html
│   ├── works/<slug>.html   # 17 case studies
│   └── legal/*.html
├── site/                   # all runtime assets served at /
│   ├── _nuxt/              # Nuxt build: JS chunks, CSS, workers, draco/basis, builds/
│   ├── _vercel_cache/      # 469 optimized image variants + index.json
│   ├── cases/, projects/   # case-study videos & images, covers, thumbs
│   ├── models/, grass_text/, water*, basis/
│   ├── audio/, fonts/, _glyphs/, about/, meta/, __nuxt_content/
│   └── favicon.*, site.webmanifest, robots.txt, sitemap.xml
└── README.md
```

## Verified locally

- All 24 routes return `200 text/html` with their real titles; unknown paths return `404` with the site's 404 page; trailing slashes return `308`.
- All 650 same-origin asset/page references found in the mirrored HTML resolve with `200` through the local server (CSS/JS/fonts/videos/payloads/optimizer URLs).
- 0 missing dynamically imported Nuxt chunks / root asset references across `_nuxt`.
- Client-side navigation tested in a real browser: `/` → `/about` → `/projects/aura` and direct loads of `/projects/premotio`, `/contact` — Nuxt payloads and lazily-loaded chunks fetched locally, zero failed requests, DOM + canvases rendered (`10` canvases on home, `11` videos on premotio).
- Range/HEAD/ETag/304 and API fallbacks tested with HTTP requests.

## Rights & notes

- All design, copy, code, models, shaders, fonts, images, audio and video are **© Emotion Agency** (emotion-agency.com / Roman Stets & Leonid Kostetskyi) and are mirrored here only for personal, educational and reference review. Do not republish this as your own site or commercial work — replace every asset first.
- Outbound links (Calendly, social profiles, client sites, Awwwards, etc.) and the original Google Tag Manager snippet remain as on the live site; they load only when online. `robots.txt` and `sitemap.xml` still reference the original domain.
- The site uses real code-rendered visuals (Three.js/WebGL, GLSL, GSAP, custom glyph rendering) — no AI-generated imagery was added.
- Deploying to a **subpath** (e.g. GitHub Pages project site) would need link rewriting; at the domain root (`node server.mjs` or a reverse proxy) it works as-is.
