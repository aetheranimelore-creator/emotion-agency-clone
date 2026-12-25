#!/usr/bin/env node
// Zero-dependency server for the Emotion Agency mirror.
//
//   node server.mjs            -> http://localhost:3001
//   PORT=8080 node server.mjs
//
// What it adds on top of plain static hosting:
//   - Clean page routes matching the live site (/about, /projects, /projects/aura, /legal/*)
//   - `_vercel/image` optimizer URLs mapped to locally cached variants
//   - `/api/_nuxt_icon/lucide` filled from bundled icon data so icons render offline
//   - Backend APIs (contact, TTS, Claude chat) answered with 503 so the UI degrades
//     gracefully instead of sending anything to the real Emotion Agency backend
//   - Range / HEAD / ETag support for video and audio
import { createServer } from 'node:http';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const SITE = join(ROOT, 'site');
const PAGES = join(ROOT, 'pages');
const PORT = Number(process.env.PORT || process.argv[2] || 3001);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.ktx2': 'image/ktx2',
  '.wasm': 'application/wasm',
  '.bin': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.map': 'application/json; charset=utf-8',
};

const HTML_CACHE = 'public, max-age=0, must-revalidate';
const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';
const STATIC_CACHE = 'public, max-age=3600';

function isFile(p) {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Page routes                                                         */
/* ------------------------------------------------------------------ */

const TOP_ROUTES = {
  '/': join(PAGES, 'index.html'),
  '/about': join(PAGES, 'about.html'),
  '/projects': join(PAGES, 'projects.html'),
  '/contact': join(PAGES, 'contact.html'),
  '/legal/cookie-policy': join(PAGES, 'legal', 'cookie-policy.html'),
  '/legal/privacy-policy': join(PAGES, 'legal', 'privacy-policy.html'),
  '/legal/terms-of-service': join(PAGES, 'legal', 'terms-of-service.html'),
};

function resolvePage(pathname) {
  if (TOP_ROUTES[pathname]) return TOP_ROUTES[pathname];
  const m = /^\/projects\/([a-z0-9][a-z0-9-]*)$/.exec(pathname);
  if (m) {
    const file = join(PAGES, 'works', `${m[1]}.html`);
    if (isFile(file)) return file;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Static files                                                        */
/* ------------------------------------------------------------------ */

function staticFileFor(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (!decoded.startsWith('/') || decoded.includes('\0')) return null;
  const rel = decoded.replace(/^\/+/, '');
  if (rel === '_vercel_cache' || rel.startsWith('_vercel_cache/')) return null;
  const full = resolve(SITE, normalize(rel));
  if (full !== SITE && !full.startsWith(SITE + sep)) return null;
  return isFile(full) ? full : null;
}

function staticCacheControl(urlPath) {
  return urlPath.startsWith('/_nuxt/') ? IMMUTABLE_CACHE : STATIC_CACHE;
}

/* ------------------------------------------------------------------ */
/* _vercel/image cache                                                 */
/* ------------------------------------------------------------------ */

const VERCEL_DIR = join(SITE, '_vercel_cache');
const vercelExact = new Map(); // url|w|q -> item
const vercelUrlW = new Map(); // url|w  -> item
const vercelByUrl = new Map(); // url -> [items]

try {
  const items = JSON.parse(readFileSync(join(VERCEL_DIR, 'index.json'), 'utf8'));
  for (const raw of items) {
    const item = {
      url: raw.url,
      w: Number(raw.w) || 0,
      q: String(raw.q ?? '82'),
      file: join(VERCEL_DIR, basename(raw.file)),
      type: raw.type || undefined,
    };
    if (!isFile(item.file)) continue;
    vercelExact.set(`${item.url}|${item.w}|${item.q}`, item);
    if (!vercelUrlW.has(`${item.url}|${item.w}`)) vercelUrlW.set(`${item.url}|${item.w}`, item);
    if (!vercelByUrl.has(item.url)) vercelByUrl.set(item.url, []);
    vercelByUrl.get(item.url).push(item);
  }
} catch {
  // No cache index: /_vercel/image will fall back to the original files.
}

function resolveVercelImage(params) {
  const rawUrl = params.get('url') || '';
  if (
    !rawUrl.startsWith('/') ||
    rawUrl.startsWith('//') ||
    rawUrl.includes('..') ||
    rawUrl.includes('\0') ||
    rawUrl.includes('\\')
  ) {
    return null;
  }
  const w = Number.parseInt(params.get('w') || '0', 10) || 0;
  const q = params.get('q') || '82';

  let item = vercelExact.get(`${rawUrl}|${w}|${q}`) || vercelUrlW.get(`${rawUrl}|${w}`);
  if (!item) {
    const list = vercelByUrl.get(rawUrl);
    if (list && list.length) {
      item = list.slice().sort((a, b) => Math.abs(a.w - w) - Math.abs(b.w - w) || b.w - a.w)[0];
    }
  }
  if (item) return { file: item.file, type: item.type };

  // Last resort: serve the original image if we mirrored it.
  const original = staticFileFor(rawUrl);
  if (original) return { file: original, type: undefined };
  return null;
}

/* ------------------------------------------------------------------ */
/* Bundled Iconify data (lucide) for /api/_nuxt_icon                   */
/* ------------------------------------------------------------------ */

const LUCIDE_ICONS = {
  'corner-right-down': {
    body: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m10 15l5 5l5-5"/><path d="M4 4h7a4 4 0 0 1 4 4v12"/></g>',
  },
  paperclip: {
    body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m16 6l-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>',
  },
  upload: {
    body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v12m5-7l-5-5l-5 5m14 7v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
  },
  x: {
    body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/>',
  },
};
const ICON_META = { lastModified: 1774935252, width: 24, height: 24 };

/* ------------------------------------------------------------------ */
/* Small response helpers                                              */
/* ------------------------------------------------------------------ */

function sendJson(req, res, status, body, extraHeaders = {}) {
  const payload = Buffer.from(JSON.stringify(body));
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': payload.length,
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    ...extraHeaders,
  };
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(payload);
}

function sendText(req, res, status, text, extraHeaders = {}) {
  const payload = Buffer.from(text);
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': payload.length,
    'Access-Control-Allow-Origin': '*',
    ...extraHeaders,
  });
  if (req.method === 'HEAD') res.end();
  else res.end(payload);
}

function handleApi(req, res, url, pathname) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
    });
    res.end();
    return;
  }

  // Iconify icons used by the site.
  if (pathname.startsWith('/api/_nuxt_icon/')) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(req, res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET, HEAD, OPTIONS' });
      return;
    }
    const prefix = pathname.slice('/api/_nuxt_icon/'.length).split('/')[0];
    if (prefix !== 'lucide') {
      sendJson(req, res, 404, { error: 'Icon collection not found' });
      return;
    }
    const wanted = (url.searchParams.get('icons') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const names = wanted.length ? wanted : Object.keys(LUCIDE_ICONS);
    const icons = {};
    for (const name of names) {
      if (LUCIDE_ICONS[name]) icons[name] = LUCIDE_ICONS[name];
    }
    sendJson(req, res, 200, { prefix: 'lucide', icons, ...ICON_META }, {
      'Cache-Control': 'public, max-age=3600',
    });
    return;
  }

  // Backend features that cannot work in a static mirror. The frontend
  // probes these with HEAD and falls back to its built-in offline modes.
  if (pathname === '/api/tts/speak') {
    sendJson(req, res, 503, {
      error: 'Text-to-speech is disabled in this offline mirror.',
    });
    return;
  }
  if (pathname === '/api/claude/chat') {
    sendJson(req, res, 503, {
      error: 'Claude chat is disabled in this offline mirror. The built-in canned guide is used instead.',
    });
    return;
  }
  if (pathname === '/api/contact' || pathname === '/api/contact/upload') {
    sendJson(req, res, 503, {
      error: 'The contact form is disabled in this offline mirror. Please email Emotion Agency directly.',
    });
    return;
  }

  sendJson(req, res, 404, { error: 'Not found' });
}

/* ------------------------------------------------------------------ */
/* File response with HEAD / ETag / Range                              */
/* ------------------------------------------------------------------ */

function sendFile(req, res, file, opts = {}) {
  let st;
  try {
    st = statSync(file);
  } catch {
    sendText(req, res, 404, '404 Not Found');
    return;
  }
  if (!st.isFile()) {
    sendText(req, res, 404, '404 Not Found');
    return;
  }

  const ext = extname(file).toLowerCase();
  const baseType = opts.type || MIME[ext] || 'application/octet-stream';
  const status = opts.status || 200;
  const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const headers = {
    'Content-Type': baseType,
    'Accept-Ranges': 'bytes',
    'ETag': etag,
    'Last-Modified': st.mtime.toUTCString(),
    'Cache-Control': opts.cacheControl || STATIC_CACHE,
    'Access-Control-Allow-Origin': '*',
    'X-Content-Type-Options': 'nosniff',
  };

  const inm = req.headers['if-none-match'];
  if (
    status === 200 &&
    inm &&
    (inm === '*' ||
      inm
        .split(',')
        .map((s) => s.trim())
        .some((tag) => tag === etag || tag === `W/${etag}` || `W/${tag}` === etag))
  ) {
    res.writeHead(304, headers);
    res.end();
    return;
  }

  const range = opts.range === false ? undefined : req.headers.range;
  if (range && /^bytes=/.test(range.trim())) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start;
      let end;
      if (m[1] === '' && m[2] !== '') {
        const suffix = Number(m[2]);
        if (!Number.isFinite(suffix) || suffix <= 0) {
          res.writeHead(416, { ...headers, 'Content-Range': `bytes */${st.size}`, 'Content-Length': 0 });
          res.end();
          return;
        }
        start = Math.max(0, st.size - suffix);
        end = st.size - 1;
      } else if (m[1] !== '') {
        start = Number(m[1]);
        end = m[2] === '' ? st.size - 1 : Math.min(Number(m[2]), st.size - 1);
      }
      if (start !== undefined) {
        if (
          !Number.isFinite(start) ||
          !Number.isFinite(end) ||
          start < 0 ||
          start > end ||
          start >= st.size
        ) {
          res.writeHead(416, { ...headers, 'Content-Range': `bytes */${st.size}`, 'Content-Length': 0 });
          res.end();
          return;
        }
        headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        const stream = createReadStream(file, { start, end });
        stream.on('error', () => res.destroy());
        stream.pipe(res);
        return;
      }
    }
  }

  headers['Content-Length'] = st.size;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

/* ------------------------------------------------------------------ */
/* HTTP server                                                         */
/* ------------------------------------------------------------------ */

const server = createServer((req, res) => {
  let url;
  let pathname;
  try {
    url = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
  } catch {
    sendText(req, res, 400, 'Bad Request');
    return;
  }

  if (pathname.startsWith('/api/')) {
    handleApi(req, res, url, pathname);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      Allow: 'GET, HEAD',
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Method Not Allowed');
    return;
  }

  // Vercel Image Optimization URLs -> local cached variants.
  if (pathname === '/_vercel/image') {
    const hit = resolveVercelImage(url.searchParams);
    if (!hit) {
      sendText(req, res, 404, 'Image not found in local cache');
      return;
    }
    sendFile(req, res, hit.file, {
      type: hit.type,
      cacheControl: IMMUTABLE_CACHE,
      range: false,
    });
    return;
  }

  // Trailing-slash page URLs redirect to the canonical clean path.
  if (pathname !== '/' && pathname.endsWith('/')) {
    const clean = pathname.replace(/\/+$/, '');
    if (resolvePage(clean)) {
      res.writeHead(308, { Location: clean + url.search });
      res.end();
      return;
    }
  }

  // Clean page routes.
  const page = resolvePage(pathname);
  if (page) {
    sendFile(req, res, page, { cacheControl: HTML_CACHE });
    return;
  }

  // Mirrored runtime assets.
  const file = staticFileFor(pathname);
  if (file) {
    sendFile(req, res, file, { cacheControl: staticCacheControl(pathname) });
    return;
  }

  // Unknown paths -> the site's own 404 page with HTTP 404.
  const notFound = join(PAGES, '404.html');
  if (isFile(notFound)) {
    sendFile(req, res, notFound, { status: 404, cacheControl: 'no-cache' });
  } else {
    sendText(req, res, 404, '404 Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Emotion Agency clone running at http://localhost:${PORT}`);
});
