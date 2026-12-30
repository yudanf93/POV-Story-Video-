import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  auditEpisodePackaging,
  buildDefaultMetadata,
  extractFirstHook,
  generateAllEpisodes,
  generateEpisodeMetadata,
  getEpisodeByCode,
  listEpisodes,
  saveEpisodeMetadata,
  saveEpisodeThumbnail,
} from './lib/yt-metadata.mjs';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
function parseCliPort(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--port' && i + 1 < argv.length) {
      const value = Number(argv[i + 1]);
      if (Number.isInteger(value) && value > 0 && value < 65536) {
        return value;
      }
    }
    if (arg.startsWith('--port=')) {
      const value = Number(arg.slice('--port='.length));
      if (Number.isInteger(value) && value > 0 && value < 65536) {
        return value;
      }
    }
  }
  return null;
}

const PORT = parseCliPort(process.argv.slice(2)) || Number(process.env.PORT) || 3001;
const HOST = '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.srt': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function sendJson(res, status, data) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
}

function sendHtml(res, status, html) {
  res.writeHead(status, {'Content-Type': 'text/html; charset=utf-8'});
  res.end(html);
}

function readJsonBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Ukuran request terlalu besar.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Body JSON tidak valid.'));
      }
    });
    req.on('error', reject);
  });
}

function serveFileSafe(res, baseDir, relPath) {
  const decoded = decodeURIComponent(relPath);
  const resolvedBase = path.resolve(baseDir);
  const target = path.resolve(resolvedBase, decoded);
  if (!target.startsWith(resolvedBase + path.sep) && target !== resolvedBase) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, {'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'});
  fs.createReadStream(target).pipe(res);
}

function renderLayout({title, activeNav, body, script = ''}) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — YouTube Upload Studio · Mas Budi</title>
  <style>
    :root {
      --bg: #070b14;
      --bg-2: #0d1424;
      --card: rgba(15, 23, 42, 0.78);
      --border: rgba(148, 163, 184, 0.18);
      --text: #f8fafc;
      --muted: #94a3b8;
      --gold: #f5b942;
      --emerald: #34d399;
      --crimson: #f87171;
      --sky: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: var(--text);
      background:
        radial-gradient(circle at 12% 10%, rgba(245,185,66,0.12), transparent 36%),
        radial-gradient(circle at 88% 18%, rgba(52,211,153,0.10), transparent 34%),
        linear-gradient(180deg, #070b14 0%, #0b1120 100%);
    }
    a { color: inherit; text-decoration: none; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 32px;
      background: rgba(7, 11, 20, 0.85);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 800;
      font-size: 18px;
      letter-spacing: 0.2px;
    }
    .brand-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--gold), var(--emerald));
      box-shadow: 0 0 14px rgba(245,185,66,0.65);
    }
    .nav {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .nav a {
      padding: 8px 16px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      color: var(--muted);
      border: 1px solid transparent;
      transition: 0.15s ease;
    }
    .nav a:hover { color: var(--text); background: rgba(255,255,255,0.06); }
    .nav a.active {
      color: var(--gold);
      background: rgba(245,185,66,0.12);
      border-color: rgba(245,185,66,0.35);
    }
    .container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 36px 28px 64px;
    }
    .hero {
      padding: 40px 44px;
      border-radius: 24px;
      background: var(--card);
      border: 1px solid var(--border);
      box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      margin-bottom: 28px;
    }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      color: var(--gold);
      background: rgba(245,185,66,0.12);
      border: 1px solid rgba(245,185,66,0.35);
      margin-bottom: 18px;
    }
    h1 { margin: 0 0 12px; font-size: 38px; line-height: 1.15; letter-spacing: -0.5px; }
    h2 { margin: 0 0 14px; font-size: 22px; }
    p.lead { margin: 0 0 26px; color: var(--muted); font-size: 16px; max-width: 720px; line-height: 1.55; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 22px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.06);
      color: var(--text);
      cursor: pointer;
      transition: 0.16s ease;
    }
    .btn:hover { background: rgba(255,255,255,0.12); transform: translateY(-1px); }
    .btn:disabled { opacity: 0.55; cursor: wait; transform: none; }
    .btn-primary {
      background: linear-gradient(135deg, #f5b942, #eab308);
      color: #0b1120;
      border: none;
      box-shadow: 0 10px 26px rgba(245,185,66,0.3);
    }
    .btn-primary:hover { background: linear-gradient(135deg, #fbbf24, #f59e0b); }
    .btn-emerald {
      background: linear-gradient(135deg, #34d399, #10b981);
      color: #052e2b;
      border: none;
    }
    .btn-sm { padding: 8px 14px; font-size: 13px; border-radius: 10px; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .stat {
      padding: 20px 24px;
      border-radius: 18px;
      background: var(--card);
      border: 1px solid var(--border);
    }
    .stat .label { color: var(--muted); font-size: 13px; margin-bottom: 6px; }
    .stat .value { font-size: 30px; font-weight: 800; color: var(--text); }
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
      gap: 20px;
    }
    .ep-card {
      display: flex;
      flex-direction: column;
      border-radius: 20px;
      overflow: hidden;
      background: var(--card);
      border: 1px solid var(--border);
      transition: 0.18s ease;
    }
    .ep-card:hover { border-color: rgba(245,185,66,0.45); transform: translateY(-2px); }
    .ep-thumb {
      position: relative;
      aspect-ratio: 16 / 9;
      background: linear-gradient(135deg, #0f172a, #1e293b);
      overflow: hidden;
    }
    .ep-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ep-thumb-fallback {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      color: var(--muted); font-weight: 700; font-size: 18px;
      background: radial-gradient(circle at 30% 30%, #334155, #0f172a);
    }
    .code-pill {
      position: absolute;
      top: 12px; left: 12px;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(7,11,20,0.86);
      border: 1px solid rgba(245,185,66,0.5);
      color: var(--gold);
      font-size: 12px; font-weight: 800;
    }
    .ep-body { padding: 18px 20px 20px; flex: 1; display: flex; flex-direction: column; gap: 12px; }
    .ep-title { font-size: 17px; font-weight: 700; line-height: 1.35; margin: 0; }
    .ep-meta { color: var(--muted); font-size: 13px; display: flex; flex-wrap: wrap; gap: 12px; }
    .badges { display: flex; flex-wrap: wrap; gap: 6px; }
    .badge {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      border: 1px solid var(--border);
      color: var(--muted);
    }
    .badge.ok { color: var(--emerald); border-color: rgba(52,211,153,0.4); background: rgba(52,211,153,0.1); }
    .badge.gold { color: var(--gold); border-color: rgba(245,185,66,0.4); background: rgba(245,185,66,0.1); }
    .ep-actions { margin-top: auto; display: flex; gap: 8px; padding-top: 6px; }
    .detail-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      gap: 24px;
      align-items: start;
    }
    @media (max-width: 1020px) { .detail-grid { grid-template-columns: 1fr; } }
    .panel {
      padding: 24px;
      border-radius: 20px;
      background: var(--card);
      border: 1px solid var(--border);
    }
    canvas#thumbCanvas {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 14px;
      border: 1px solid var(--border);
      display: block;
      background: #090d16;
      margin-bottom: 16px;
    }
    .field { margin-bottom: 14px; }
    .field-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    label { font-size: 13px; font-weight: 700; color: #cbd5e1; }
    .hint { font-size: 12px; color: var(--muted); }
    input[type="text"], select, textarea {
      width: 100%;
      padding: 11px 14px;
      border-radius: 11px;
      border: 1px solid var(--border);
      background: rgba(7, 11, 20, 0.72);
      color: var(--text);
      font-family: inherit;
      font-size: 14px;
      line-height: 1.5;
    }
    textarea { resize: vertical; }
    .accent-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .accent-btn {
      padding: 7px 14px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 700;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.05);
      color: var(--text);
      cursor: pointer;
    }
    .accent-btn.active { border-color: var(--gold); background: rgba(245,185,66,0.16); color: var(--gold); }
    .toast {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 99;
      padding: 12px 20px;
      border-radius: 12px;
      background: rgba(16, 185, 129, 0.96);
      color: #052e2b;
      font-weight: 800;
      font-size: 14px;
      box-shadow: 0 14px 36px rgba(0,0,0,0.45);
      opacity: 0;
      transform: translateY(12px);
      transition: 0.2s ease;
      pointer-events: none;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
    .toast.err { background: rgba(248, 113, 113, 0.96); color: #450a0a; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 640px) { .row-2 { grid-template-columns: 1fr; } }
    .saved-preview {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
      font-size: 13px;
      color: var(--muted);
    }
    .saved-preview a { color: var(--emerald); text-decoration: underline; }
  </style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="/">
      <span class="brand-dot"></span>
      <span>YouTube Upload Studio · Mas Budi</span>
    </a>
    <nav class="nav">
      <a href="/" class="${activeNav === 'home' ? 'active' : ''}">Dashboard</a>
      <a href="/konten/" class="${activeNav === 'list' ? 'active' : ''}">Daftar Konten</a>
      <a href="/konten/detail/002" class="${activeNav === 'detail-002' ? 'active' : ''}">Detail #002</a>
      <a href="/konten/detail/003" class="${activeNav === 'detail-003' ? 'active' : ''}">Detail #003</a>
    </nav>
  </header>
  <main class="container">
    ${body}
  </main>
  <div id="toast" class="toast"></div>
  <script>
    function showToast(msg, isErr) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.className = 'toast show' + (isErr ? ' err' : '');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => { el.className = 'toast'; }, 2600);
    }
    async function copyText(id, label) {
      const el = document.getElementById(id);
      const val = el ? el.value : '';
      try {
        await navigator.clipboard.writeText(val);
        showToast(label + ' disalin!');
      } catch {
        el.select();
        document.execCommand('copy');
        showToast(label + ' disalin!');
      }
    }
  </script>
  ${script}
</body>
</html>`;
}

function getPreviewUrl(ep) {
  if (ep.hasThumbnail) {
    return `/media/output/${encodeURIComponent(ep.code)}/${encodeURIComponent(ep.thumbFile)}`;
  }
  const hero = ep.metadata?.thumbnailImage || (ep.code === '003' && ep.images.includes('scene-05.jpg') ? 'scene-05.jpg' : ep.images[0]);
  if (hero) {
    return `/media/public/episodes/${encodeURIComponent(ep.folderName)}/images/${encodeURIComponent(hero)}`;
  }
  return '';
}

function renderEpisodeCard(ep) {
  const thumbUrl = getPreviewUrl(ep);
  const duration = ep.remotion?.durationFormatted || '--:--';
  return `
    <article class="ep-card">
      <div class="ep-thumb">
        ${thumbUrl ? `<img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(ep.title)}" loading="lazy" />` : `<div class="ep-thumb-fallback">Episode #${escapeHtml(ep.code)}</div>`}
        <span class="code-pill">#${escapeHtml(ep.code)}</span>
      </div>
      <div class="ep-body">
        <h3 class="ep-title">${escapeHtml(ep.title)}</h3>
        <div class="ep-meta">
          <span>⏱ ${escapeHtml(duration)}</span>
          <span>🖼 ${ep.images.length} gambar</span>
          ${ep.videos.length ? `<span>🎬 ${ep.videos.length} klip</span>` : ''}
        </div>
        <div class="badges">
          <span class="badge ${ep.hasVoiceover ? 'ok' : ''}">${ep.hasVoiceover ? '✓ Voiceover' : 'Voiceover -'}</span>
          <span class="badge ${ep.hasSrt ? 'ok' : ''}">${ep.hasSrt ? '✓ SRT KBBI' : 'SRT -'}</span>
          <span class="badge ${ep.hasMetadata ? 'gold' : ''}">${ep.hasMetadata ? '✓ Metadata YT' : 'Belum Generate'}</span>
          <span class="badge ${ep.hasThumbnail ? 'gold' : ''}">${ep.hasThumbnail ? '✓ Thumbnail PNG' : 'Thumb -'}</span>
        </div>
        <div class="ep-actions">
          <a class="btn btn-primary btn-sm" style="flex:1" href="/konten/detail/${escapeHtml(ep.code)}">Buka Detail →</a>
          <button class="btn btn-sm" onclick="generateOne('${escapeHtml(ep.code)}', this)">⚡ Generate</button>
        </div>
      </div>
    </article>`;
}

function renderHomePage(episodes) {
  const withMeta = episodes.filter((e) => e.hasMetadata).length;
  const withThumb = episodes.filter((e) => e.hasThumbnail).length;
  const totalImages = episodes.reduce((s, e) => s + e.images.length, 0);

  const body = `
    <section class="hero">
      <div class="eyebrow">✦ YouTube Upload Kit Generator</div>
      <h1>Siapkan Thumbnail, Caption &amp; Deskripsi YouTube dalam 1 Klik</h1>
      <p class="lead">
        Kelola seluruh episode video Mas Budi langsung dari folder <code>results/</code>.
        Klik tombol di bawah untuk meng-generate metadata (judul, caption, deskripsi lengkap + timestamp babak, hashtags, tags) untuk semua episode sekaligus, lalu diarahkan ke daftar konten.
      </p>
      <div class="actions">
        <button id="btnGenAll" class="btn btn-primary" onclick="generateAll()">⚡ Generate Semua &amp; Buka /konten/</button>
        <a class="btn" href="/konten/">Lihat Daftar Konten (/konten/)</a>
        <a class="btn" href="/konten/detail/002">Buka Detail #002</a>
        <a class="btn" href="/konten/detail/003">Buka Detail #003</a>
      </div>
    </section>

    <section class="stats-grid">
      <div class="stat"><div class="label">Total Episode</div><div class="value">${episodes.length}</div></div>
      <div class="stat"><div class="label">Metadata Siap</div><div class="value">${withMeta} / ${episodes.length}</div></div>
      <div class="stat"><div class="label">Thumbnail Tersimpan</div><div class="value">${withThumb} / ${episodes.length}</div></div>
      <div class="stat"><div class="label">Total Gambar Scene</div><div class="value">${totalImages}</div></div>
    </section>

    <h2>Akses Cepat Episode</h2>
    <div class="cards-grid">
      ${episodes.map(renderEpisodeCard).join('')}
    </div>`;

  const script = `<script>
    async function generateAll() {
      const btn = document.getElementById('btnGenAll');
      btn.disabled = true;
      btn.textContent = '⏳ Sedang meng-generate...';
      try {
        const res = await fetch('/api/generate-all', { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal generate');
        showToast('Berhasil generate ' + data.count + ' episode!');
        setTimeout(() => { window.location.href = data.redirect || '/konten/'; }, 500);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '⚡ Generate Semua & Buka /konten/';
      }
    }
    async function generateOne(code, btn) {
      btn.disabled = true;
      btn.textContent = '⏳...';
      try {
        const res = await fetch('/api/konten/' + encodeURIComponent(code) + '/generate', { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal generate');
        showToast('Metadata #' + code + ' berhasil dibuat!');
        setTimeout(() => window.location.reload(), 450);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '⚡ Generate';
      }
    }
  </script>`;

  return renderLayout({title: 'Dashboard', activeNav: 'home', body, script});
}

function renderListPage(episodes) {
  const body = `
    <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px; margin-bottom:24px;">
      <div>
        <div class="eyebrow">Daftar Data · /konten/</div>
        <h1 style="font-size:32px; margin-bottom:6px;">Daftar Semua Konten YouTube</h1>
        <p class="lead" style="margin:0;">Pilih episode untuk mengedit thumbnail 1280×720, caption, deskripsi, dan tags sebelum upload ke YouTube.</p>
      </div>
      <div class="actions">
        <button id="btnGenAllList" class="btn btn-primary" onclick="generateAll()">⚡ Generate Ulang Semua</button>
        <a class="btn" href="/">← Dashboard</a>
      </div>
    </div>
    <div class="cards-grid">
      ${episodes.map(renderEpisodeCard).join('')}
    </div>`;

  const script = `<script>
    async function generateAll() {
      const btn = document.getElementById('btnGenAllList');
      btn.disabled = true;
      btn.textContent = '⏳ Meng-generate...';
      try {
        const res = await fetch('/api/generate-all', { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal generate');
        showToast('Semua ' + data.count + ' episode diperbarui!');
        setTimeout(() => window.location.reload(), 500);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '⚡ Generate Ulang Semua';
      }
    }
    async function generateOne(code, btn) {
      btn.disabled = true;
      btn.textContent = '⏳...';
      try {
        const res = await fetch('/api/konten/' + encodeURIComponent(code) + '/generate', { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal generate');
        showToast('Metadata #' + code + ' diperbarui!');
        setTimeout(() => window.location.reload(), 450);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
        btn.textContent = '⚡ Generate';
      }
    }
  </script>`;

  return renderLayout({title: 'Daftar Konten', activeNav: 'list', body, script});
}

function renderDetailPage(episode, allEpisodes) {
  const meta = episode.metadata || buildDefaultMetadata(episode);
  const imageOptions = episode.images.length
    ? episode.images
        .map(
          (img) =>
            `<option value="${escapeHtml(img)}" ${meta.thumbnailImage === img ? 'selected' : ''}>${escapeHtml(img)}</option>`,
        )
        .join('')
    : '<option value="">(Belum ada gambar di folder public/.../images)</option>';

  const epSwitcher = allEpisodes
    .map(
      (e) =>
        `<a class="btn btn-sm ${e.code === episode.code ? 'btn-primary' : ''}" href="/konten/detail/${escapeHtml(e.code)}">#${escapeHtml(e.code)}</a>`,
    )
    .join('');

  const audit = auditEpisodePackaging({
    title: meta.title,
    thumbnailHeadline: meta.thumbnailHeadline,
    scriptClean: episode.scriptClean,
    description: meta.description,
    hashtags: meta.hashtags,
  });

  const payload = {
    code: episode.code,
    folderName: episode.folderName,
    slug: episode.slug,
    thumbFile: episode.thumbFile,
    initialAccent: meta.thumbnailAccent || 'gold',
    hasThumbnail: episode.hasThumbnail,
    firstHook: extractFirstHook(episode.scriptClean),
    scriptClean: episode.scriptClean || '',
  };

  const body = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:22px;">
      <div>
        <div class="eyebrow">Detail Upload Kit · #${escapeHtml(episode.code)}</div>
        <h1 style="font-size:28px; margin:0 0 4px;">${escapeHtml(episode.folderName)}</h1>
        <div class="ep-meta">
          <span>⏱ ${escapeHtml(episode.remotion?.durationFormatted || '--:--')}</span>
          <span>🖼 ${episode.images.length} gambar</span>
          <span>${episode.hasVoiceover ? '✓ Voiceover siap' : 'Voiceover belum ada'}</span>
          <span>${episode.hasSrt ? '✓ SRT KBBI siap' : 'SRT belum ada'}</span>
        </div>
      </div>
      <div class="actions">
        ${epSwitcher}
        <a class="btn btn-sm" href="/konten/">← Daftar Konten</a>
      </div>
    </div>

    <div class="detail-grid">
      <section class="panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h2 style="margin:0;">Thumbnail Studio (1280×720)</h2>
          <span class="badge gold">Live Preview</span>
        </div>
        <canvas id="thumbCanvas" width="1280" height="720"></canvas>

        <div class="row-2">
          <div class="field">
            <label for="thumbnailImage">Pilih Gambar Latar</label>
            <select id="thumbnailImage">${imageOptions}</select>
          </div>
          <div class="field">
            <label for="badge">Badge Kategori</label>
            <input id="badge" type="text" value="${escapeHtml(meta.badge)}" />
          </div>
        </div>

        <div class="field">
          <label for="thumbnailHeadline">Headline Thumbnail (Enter untuk baris baru)</label>
          <textarea id="thumbnailHeadline" rows="3">${escapeHtml(meta.thumbnailHeadline)}</textarea>
        </div>

        <div class="field">
          <label for="thumbnailSubtext">Subteks Pendek</label>
          <input id="thumbnailSubtext" type="text" value="${escapeHtml(meta.thumbnailSubtext)}" />
        </div>

        <div class="field">
          <label>Warna Aksen</label>
          <div class="accent-row" style="margin-top:6px;">
            <button type="button" class="accent-btn" data-accent="gold">🟡 Gold</button>
            <button type="button" class="accent-btn" data-accent="crimson">🔴 Crimson</button>
            <button type="button" class="accent-btn" data-accent="emerald">🟢 Emerald</button>
            <button type="button" class="accent-btn" data-accent="sky">🔵 Sky</button>
          </div>
        </div>

        <div class="actions" style="margin-top:16px;">
          <button id="btnSaveThumb" class="btn btn-emerald" onclick="saveThumbnail()">💾 Simpan Thumbnail ke output/</button>
          <button class="btn" onclick="downloadThumbnail()">⬇ Download PNG</button>
        </div>

        <div id="savedThumbInfo" class="saved-preview">
          ${episode.hasThumbnail
            ? `Thumbnail tersimpan: <a target="_blank" href="/media/output/${escapeHtml(episode.code)}/${escapeHtml(episode.thumbFile)}">results/${escapeHtml(episode.folderName)}/output/${escapeHtml(episode.thumbFile)}</a>`
            : `Belum disimpan ke <code>results/${escapeHtml(episode.folderName)}/output/${escapeHtml(episode.thumbFile)}</code>.`}
        </div>
      </section>

      <section class="panel">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h2 style="margin:0;">Metadata YouTube</h2>
          <span class="badge ${episode.hasMetadata ? 'ok' : ''}">${episode.hasMetadata ? '✓ Tersimpan' : 'Draft Otomatis'}</span>
        </div>

        <div class="field">
          <div class="field-header">
            <label for="ytTitle">Judul YouTube <span id="titleCount" class="hint"></span></label>
            <button class="btn btn-sm" type="button" onclick="copyText('ytTitle', 'Judul')">📋 Copy</button>
          </div>
          <input id="ytTitle" type="text" value="${escapeHtml(meta.title)}" />
        </div>

        <div class="field">
          <div class="field-header">
            <label for="ytCaption">Caption Singkat (MedSos / Post / Shorts)</label>
            <button class="btn btn-sm" type="button" onclick="copyText('ytCaption', 'Caption')">📋 Copy</button>
          </div>
          <textarea id="ytCaption" rows="4">${escapeHtml(meta.caption)}</textarea>
        </div>

        <div class="field">
          <div class="field-header">
            <label for="ytDescription">Deskripsi YouTube</label>
            <button class="btn btn-sm" type="button" onclick="copyText('ytDescription', 'Deskripsi')">📋 Copy</button>
          </div>
          <textarea id="ytDescription" rows="13">${escapeHtml(meta.description)}</textarea>
        </div>

        <div class="field">
          <div class="field-header">
            <label for="ytHashtags">Hashtags</label>
            <button class="btn btn-sm" type="button" onclick="copyText('ytHashtags', 'Hashtags')">📋 Copy</button>
          </div>
          <input id="ytHashtags" type="text" value="${escapeHtml(meta.hashtags)}" />
        </div>

        <div class="field">
          <div class="field-header">
            <label for="ytTags">Tags YouTube (pisahkan dengan koma)</label>
            <button class="btn btn-sm" type="button" onclick="copyText('ytTags', 'Tags')">📋 Copy</button>
          </div>
          <textarea id="ytTags" rows="3">${escapeHtml(meta.tags)}</textarea>
        </div>

        <div class="actions" style="margin-top:16px;">
          <button id="btnSaveMeta" class="btn btn-primary" onclick="saveMetadata()">💾 Simpan Metadata ke output/</button>
          <button id="btnRegenMeta" class="btn" onclick="regenMetadata()">⚡ Generate Ulang</button>
        </div>

        <div class="saved-preview">
          Output file: <code>results/${escapeHtml(episode.folderName)}/output/yt-metadata.json</code>,
          <code>${escapeHtml(episode.captionFile)}</code>, <code>${escapeHtml(episode.descFile)}</code>
        </div>
      </section>
    </div>

    <section class="panel" id="packagingAuditPanel" style="margin-top:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div>
          <h2 style="margin:0 0 2px;">CTR Packaging &amp; Hook Audit</h2>
          <div class="hint">Otomatis mengecek pasangan Judul + Thumbnail, potongan mobile 40 karakter, SEO 2 baris pertama, hashtag (≤15), &amp; skor hook pembuka.</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span id="auditPackPill" class="badge ${audit.packagingScore >= 80 ? 'ok' : (audit.packagingScore >= 60 ? 'gold' : '')}">Packaging: ${audit.packagingScore}/100 (${escapeHtml(audit.packagingVerdict)})</span>
          <span id="auditHookPill" class="badge ${audit.hookScore >= 75 ? 'ok' : (audit.hookScore >= 55 ? 'gold' : '')}">Hook: ${audit.hookScore}/100 (${escapeHtml(audit.hookVerdict)})</span>
        </div>
      </div>

      <div class="stats-grid" style="margin-bottom:14px; grid-template-columns:repeat(auto-fit,minmax(240px,1fr));">
        <div class="stat" style="padding:14px 16px;">
          <div class="label">Preview Feed Mobile (40 char)</div>
          <div id="auditMobilePreview" style="font-size:14px; font-weight:700; color:#f8fafc; line-height:1.4;">${escapeHtml(audit.mobilePreview || '-')}</div>
        </div>
        <div class="stat" style="padding:14px 16px;">
          <div class="label">Teks Thumbnail &amp; Duplikasi</div>
          <div id="auditThumbDup" style="font-size:14px; font-weight:700; color:#f8fafc; line-height:1.4;">${audit.thumbWordCount} kata · duplikat: ${escapeHtml(audit.duplicateWords.length ? audit.duplicateWords.join(', ') : 'tidak ada')}</div>
        </div>
        <div class="stat" style="padding:14px 16px;">
          <div class="label">Hashtag &amp; SEO 2 Baris Pertama</div>
          <div id="auditSeoHash" style="font-size:14px; font-weight:700; color:#f8fafc; line-height:1.4;">${audit.hashtagCount}/15 hashtag · SEO 2 baris: ${audit.seoFirstTwoLinesOk ? 'OK' : 'perlu kata kunci'}</div>
        </div>
      </div>

      <div id="auditIssuesList" style="display:flex; flex-direction:column; gap:6px; margin-bottom:12px;">
        ${audit.issues
          .map((iss) => {
            const color = iss.level === 'PASS' ? '#34d399' : iss.level === 'WARN' ? '#f5b942' : '#f87171';
            return `<div style="font-size:13px; color:#cbd5e1;"><span style="color:${color}; font-weight:800;">[${escapeHtml(iss.level)}]</span> ${escapeHtml(iss.message)}</div>`;
          })
          .join('')}
      </div>

      <div class="saved-preview" style="margin-top:10px; padding-top:10px;">
        <strong>Hook Pembuka:</strong> <span id="auditHookText" style="color:#e2e8f0;">${escapeHtml(audit.firstHook || '(naskah belum tersedia)')}</span>
        <div id="auditHookHint" style="margin-top:4px;">Tautan terlemah: <code>${escapeHtml(audit.hookWeakest)}</code> — ${escapeHtml(audit.hookTip)}</div>
      </div>
    </section>`;

  const script = `<script>
    const EP = ${safeJsonForScript(payload)};
    const ACCENTS = {
      gold: { main: '#f5b942', glow: 'rgba(245,185,66,0.45)', dark: '#1a1204' },
      crimson: { main: '#f87171', glow: 'rgba(248,113,113,0.45)', dark: '#200909' },
      emerald: { main: '#34d399', glow: 'rgba(52,211,153,0.45)', dark: '#041f16' },
      sky: { main: '#38bdf8', glow: 'rgba(56,189,248,0.45)', dark: '#061a26' },
    };
    let currentAccent = EP.initialAccent || 'gold';
    const loadedImgs = new Map();
    const canvas = document.getElementById('thumbCanvas');
    const ctx = canvas.getContext('2d');

    function updateTitleCount() {
      const len = document.getElementById('ytTitle').value.length;
      const el = document.getElementById('titleCount');
      el.textContent = '(' + len + '/100)';
      el.style.color = len > 100 ? '#f87171' : '#94a3b8';
    }

    function setAccentButtons() {
      document.querySelectorAll('.accent-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.accent === currentAccent);
      });
    }

    function drawRoundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function renderCanvas() {
      const imgFile = document.getElementById('thumbnailImage').value;
      const badgeText = (document.getElementById('badge').value || '').toUpperCase();
      const headline = document.getElementById('thumbnailHeadline').value || '';
      const subtext = document.getElementById('thumbnailSubtext').value || '';
      const theme = ACCENTS[currentAccent] || ACCENTS.gold;

      const paint = (img) => {
        ctx.clearRect(0, 0, 1280, 720);
        if (img) {
          const scale = Math.max(1280 / img.width, 720 / img.height);
          const dw = img.width * scale;
          const dh = img.height * scale;
          ctx.drawImage(img, (1280 - dw) / 2, (720 - dh) / 2, dw, dh);
        } else {
          const bg = ctx.createLinearGradient(0, 0, 1280, 720);
          bg.addColorStop(0, '#0f172a');
          bg.addColorStop(1, '#1e293b');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, 1280, 720);
        }

        // Dramatic left-side gradient for punchy YouTube legibility
        const grad = ctx.createLinearGradient(0, 0, 960, 0);
        grad.addColorStop(0, 'rgba(6, 9, 16, 0.94)');
        grad.addColorStop(0.55, 'rgba(6, 9, 16, 0.72)');
        grad.addColorStop(1, 'rgba(6, 9, 16, 0.08)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);

        const bottomGrad = ctx.createLinearGradient(0, 500, 0, 720);
        bottomGrad.addColorStop(0, 'rgba(0,0,0,0)');
        bottomGrad.addColorStop(1, 'rgba(0,0,0,0.68)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, 500, 1280, 220);

        // Top badge
        if (badgeText) {
          ctx.font = '800 26px system-ui, -apple-system, Segoe UI, sans-serif';
          const tw = ctx.measureText(badgeText).width;
          drawRoundRect(68, 66, tw + 46, 52, 999);
          ctx.fillStyle = theme.main;
          ctx.fill();
          ctx.fillStyle = '#090d16';
          ctx.textBaseline = 'middle';
          ctx.fillText(badgeText, 91, 93);
        }

        // Main headline (up to 4 lines)
        const lines = headline.split('\\n').map((l) => l.trim()).filter(Boolean).slice(0, 4);
        ctx.font = '900 92px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.textBaseline = 'top';
        let y = 160;
        lines.forEach((line, idx) => {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 22;
          ctx.shadowOffsetY = 6;
          ctx.fillStyle = idx === 1 ? theme.main : '#ffffff';
          ctx.fillText(line, 68, y, 760);
          ctx.restore();
          y += 102;
        });

        // Accent bar
        ctx.fillStyle = theme.main;
        drawRoundRect(68, Math.min(545, y + 12), 140, 8, 4);
        ctx.fill();

        // Subtext
        if (subtext) {
          ctx.font = '700 30px system-ui, -apple-system, Segoe UI, sans-serif';
          ctx.fillStyle = '#e2e8f0';
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 12;
          ctx.fillText(subtext, 68, Math.min(578, y + 40), 760);
          ctx.restore();
        }

        // Mas Budi watermark pill bottom-right
        ctx.font = '800 24px system-ui, -apple-system, Segoe UI, sans-serif';
        const brandLabel = 'MAS BUDI';
        const bw = ctx.measureText(brandLabel).width + 44;
        drawRoundRect(1280 - bw - 48, 720 - 82, bw, 46, 999);
        ctx.fillStyle = 'rgba(7,11,20,0.82)';
        ctx.fill();
        ctx.strokeStyle = theme.main;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = theme.main;
        ctx.textBaseline = 'middle';
        ctx.fillText(brandLabel, 1280 - bw - 26, 720 - 58);
      };

      if (!imgFile) {
        paint(null);
        return;
      }
      const src = '/media/public/episodes/' + encodeURIComponent(EP.folderName) + '/images/' + encodeURIComponent(imgFile);
      if (loadedImgs.has(src)) {
        paint(loadedImgs.get(src));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImgs.set(src, img);
        paint(img);
      };
      img.onerror = () => paint(null);
      img.src = src;
    }

    async function saveMetadata() {
      const btn = document.getElementById('btnSaveMeta');
      btn.disabled = true;
      try {
        const body = {
          title: document.getElementById('ytTitle').value,
          badge: document.getElementById('badge').value,
          thumbnailHeadline: document.getElementById('thumbnailHeadline').value,
          thumbnailSubtext: document.getElementById('thumbnailSubtext').value,
          thumbnailAccent: currentAccent,
          thumbnailImage: document.getElementById('thumbnailImage').value,
          caption: document.getElementById('ytCaption').value,
          description: document.getElementById('ytDescription').value,
          hashtags: document.getElementById('ytHashtags').value,
          tags: document.getElementById('ytTags').value,
        };
        const res = await fetch('/api/konten/' + encodeURIComponent(EP.code) + '/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal simpan');
        showToast('Metadata berhasil disimpan ke output/!');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
      }
    }

    async function regenMetadata() {
      const btn = document.getElementById('btnRegenMeta');
      btn.disabled = true;
      try {
        const res = await fetch('/api/konten/' + encodeURIComponent(EP.code) + '/generate', { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal generate');
        showToast('Metadata di-generate ulang!');
        setTimeout(() => window.location.reload(), 450);
      } catch (err) {
        showToast(err.message, true);
        btn.disabled = false;
      }
    }

    async function saveThumbnail() {
      const btn = document.getElementById('btnSaveThumb');
      btn.disabled = true;
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const res = await fetch('/api/konten/' + encodeURIComponent(EP.code) + '/thumbnail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Gagal simpan thumbnail');
        document.getElementById('savedThumbInfo').innerHTML =
          'Thumbnail tersimpan: <a target="_blank" href="' + data.url + '">' + data.path + '</a>';
        showToast('Thumbnail 1280×720 disimpan ke output/!');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
      }
    }

    function downloadThumbnail() {
      const a = document.createElement('a');
      a.download = EP.thumbFile;
      a.href = canvas.toDataURL('image/png');
      a.click();
    }

    const ALLOWED_ACRONYMS = new Set([
      'UPF','UMP','TJ','MRT','LRT','ODOL','ETLE','BTS','OJK','BMKG','KAI','PPN','DTP',
      'GBK','PIK','TMII','DKI','BINA','PELNI','KBBI','AI','DIY','RI','BI','BPS','POV',
      'BBM','FNB','SK','UMKM','IDR','CCTV','GPS','VPN','URL','WIM','KRL','PBB','QRIS','PNS','ASN'
    ]);
    const STOPWORDS_ID = new Set([
      'di','ke','dari','dan','yang','ini','itu','untuk','atau','tapi','dengan','pada','adalah',
      'ada','bisa','jadi','akan','saat','nya','aja','saja','dalam','juga','tidak','nggak','gak',
      'masih','lebih','paling','mulai','baru','bukan','bikin','sampai','seru','mana','apa','siapa','kenapa','kok','rp','jt','t','s','d'
    ]);

    function tokenizeSig(text) {
      const cleaned = String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
      const out = [];
      const seen = new Set();
      for (const tok of cleaned.split(/\s+/)) {
        if (tok.length < 2 || STOPWORDS_ID.has(tok) || seen.has(tok)) continue;
        seen.add(tok);
        out.push(tok);
      }
      return out;
    }

    function escapeHtmlClient(v) {
      return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function runLiveAudit() {
      const t = document.getElementById('ytTitle').value.replace(/\s+/g, ' ').trim();
      const th = document.getElementById('thumbnailHeadline').value.replace(/\s+/g, ' ').trim();
      const desc = document.getElementById('ytDescription').value || '';
      const hashStr = document.getElementById('ytHashtags').value || '';

      let score = 100;
      const issues = [];
      const add = (level, msg, pen) => { score -= (pen || 0); issues.push({level, msg}); };

      if (t.length > 100) add('FAIL', 'Judul ' + t.length + ' karakter (batas keras YouTube 100).', 30);
      else if (t.length > 65) add('WARN', 'Judul ' + t.length + ' karakter (ideal desktop ≤60, aman ≤65).', 10);
      else add('PASS', 'Panjang judul ideal (' + t.length + ' karakter).', 0);

      const mobilePreview = t.length > 40 ? t.slice(0, 40).trimEnd() + '...' : t;
      const first40 = t.slice(0, 40);
      const concreteRe = /(?:\d+|rp\s*\d+|%|persen|\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b|\b(?:ump|ojk|bmkg|kai|bts|odol|etle|tj|mrt|lrt|transjakarta|jogja|jakarta|upf|kamojang|malioboro|tugu|gbk|paylater|pelni|bina)\b)/i;
      if (/^\s*(?:video\s+ini|penjelasan\s+tentang|pembahasan|episode\s+\d+|selamat\s+datang|mari\s+kita)/i.test(first40)) {
        add('WARN', '40 karakter pertama dibuka frasa lemah — taruh subjek/angka di depan.', 10);
      } else if (!concreteRe.test(first40) && first40.indexOf('?') === -1) {
        add('WARN', '40 karakter pertama belum memuat angka/entitas/tanda tanya kuat.', 10);
      } else {
        add('PASS', '40 karakter pertama langsung menampilkan inti topik.', 0);
      }

      if (!concreteRe.test(t)) add('WARN', 'Tambahkan angka, tanggal, persen, atau nama entitas spesifik di judul.', 10);

      const capsWords = (t.match(/\b[A-Z]{3,}\b/g) || []).filter((w) => !ALLOWED_ACRONYMS.has(w));
      if (capsWords.length > 2) add('WARN', 'Terlalu banyak ALL-CAPS non-akronim: ' + capsWords.join(', ') + ' (maks. 2).', 8);

      const banned = t.match(/\b(?:halo\s+guys|luar\s+biasa\s+banget|auto\s+kaya|dijamin\s+100%|gak\s+bakal\s+percaya|mencengangkan|wajib\s+banget|viral\s+banget)\b/gi);
      if (banned) add('FAIL', 'Mengandung kata terlarang/clickbait: ' + Array.from(new Set(banned.map((x) => x.toLowerCase()))).join(', ') + '.', 15);

      const thumbWords = th ? th.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)) : [];
      let dup = [];
      if (th) {
        if (thumbWords.length > 6) add('FAIL', 'Teks thumbnail ' + thumbWords.length + ' kata (target ≤4 kata).', 16);
        else if (thumbWords.length > 4) add('WARN', 'Teks thumbnail ' + thumbWords.length + ' kata (ideal maks. 4 kata).', 8);
        else add('PASS', 'Teks thumbnail ringkas (' + thumbWords.length + ' kata).', 0);

        const tSet = new Set(tokenizeSig(t));
        const thTok = tokenizeSig(th);
        dup = thTok.filter((w) => tSet.has(w));
        const ratio = thTok.length ? dup.length / thTok.length : 0;
        if (dup.length >= 3 || (dup.length >= 2 && ratio >= 0.5)) {
          add('FAIL', 'Duplikasi judul & thumbnail (' + dup.join(', ') + '). Gunakan teks thumbnail pelengkap!', 20);
        } else if (dup.length >= 2 || ratio >= 0.35) {
          add('WARN', 'Ada kata berulang judul vs thumbnail (' + dup.join(', ') + ').', 10);
        } else {
          add('PASS', 'Judul & thumbnail saling melengkapi (duplikasi minimal).', 0);
        }
      }

      const hashCount = (hashStr.match(/#[A-Za-z0-9_]+/g) || []).length;
      if (hashCount > 15) add('WARN', 'Hashtag ' + hashCount + ' (batas aman YouTube ≤15).', 8);
      else if (hashCount < 5) add('WARN', 'Hashtag hanya ' + hashCount + ' (rekomendasi 10–14).', 4);
      else add('PASS', 'Jumlah hashtag aman & optimal (' + hashCount + '/15).', 0);

      const firstTwo = desc.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2).join(' ');
      const foldSet = new Set(tokenizeSig(firstTwo));
      const tTok = tokenizeSig(t);
      const seoHits = tTok.filter((w) => foldSet.has(w));
      const seoOk = seoHits.length >= Math.min(2, tTok.length);
      if (seoOk) add('PASS', 'SEO 2 baris pertama memuat kata kunci utama (' + seoHits.slice(0, 4).join(', ') + ').', 0);
      else add('WARN', '2 baris pertama deskripsi belum memuat ≥2 kata kunci utama dari judul.', 6);

      score = Math.max(0, Math.min(100, score));
      const verdict = score >= 80 ? 'SIAP UPLOAD' : (score >= 60 ? 'PERLU POLES' : 'REVISI PACKAGING');
      const pill = document.getElementById('auditPackPill');
      pill.textContent = 'Packaging: ' + score + '/100 (' + verdict + ')';
      pill.className = 'badge ' + (score >= 80 ? 'ok' : (score >= 60 ? 'gold' : ''));

      document.getElementById('auditMobilePreview').textContent = mobilePreview || '-';
      document.getElementById('auditThumbDup').textContent = thumbWords.length + ' kata · duplikat: ' + (dup.length ? dup.join(', ') : 'tidak ada');
      document.getElementById('auditSeoHash').textContent = hashCount + '/15 hashtag · SEO 2 baris: ' + (seoOk ? 'OK' : 'perlu kata kunci');
      document.getElementById('auditIssuesList').innerHTML = issues.map((iss) => {
        const col = iss.level === 'PASS' ? '#34d399' : (iss.level === 'WARN' ? '#f5b942' : '#f87171');
        return '<div style="font-size:13px; color:#cbd5e1;"><span style="color:' + col + '; font-weight:800;">[' + iss.level + ']</span> ' + escapeHtmlClient(iss.msg) + '</div>';
      }).join('');
    }

    ['thumbnailImage', 'badge', 'thumbnailHeadline', 'thumbnailSubtext'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderCanvas);
      document.getElementById(id).addEventListener('change', renderCanvas);
    });
    ['ytTitle', 'thumbnailHeadline', 'ytDescription', 'ytHashtags'].forEach((id) => {
      document.getElementById(id).addEventListener('input', runLiveAudit);
    });
    document.getElementById('ytTitle').addEventListener('input', updateTitleCount);
    document.querySelectorAll('.accent-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentAccent = btn.dataset.accent;
        setAccentButtons();
        renderCanvas();
      });
    });

    setAccentButtons();
    updateTitleCount();
    runLiveAudit();
    renderCanvas();
  </script>`;

  return renderLayout({
    title: `Detail #${episode.code}`,
    activeNav: `detail-${episode.code}`,
    body,
    script,
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    // Media routes
    if (method === 'GET' && pathname.startsWith('/media/public/')) {
      const rel = pathname.slice('/media/public/'.length);
      serveFileSafe(res, PUBLIC_DIR, rel);
      return;
    }

    const outMediaMatch = pathname.match(/^\/media\/output\/([^/]+)\/([^/]+)$/);
    if (method === 'GET' && outMediaMatch) {
      const ep = getEpisodeByCode(ROOT_DIR, decodeURIComponent(outMediaMatch[1]));
      if (!ep) {
        res.writeHead(404);
        res.end('Episode not found');
        return;
      }
      serveFileSafe(res, ep.outputDir, outMediaMatch[2]);
      return;
    }

    // API routes
    if (method === 'POST' && pathname === '/api/generate-all') {
      const generated = generateAllEpisodes(ROOT_DIR);
      sendJson(res, 200, {
        ok: true,
        count: generated.length,
        episodes: generated.map((g) => ({code: g.code, folderName: g.folderName})),
        redirect: '/konten/',
      });
      return;
    }

    const genMatch = pathname.match(/^\/api\/konten\/([^/]+)\/generate$/);
    if (method === 'POST' && genMatch) {
      const metadata = generateEpisodeMetadata(ROOT_DIR, decodeURIComponent(genMatch[1]));
      sendJson(res, 200, {ok: true, metadata});
      return;
    }

    const saveMatch = pathname.match(/^\/api\/konten\/([^/]+)\/save$/);
    if (method === 'POST' && saveMatch) {
      const body = await readJsonBody(req);
      const metadata = saveEpisodeMetadata(ROOT_DIR, decodeURIComponent(saveMatch[1]), body);
      sendJson(res, 200, {ok: true, metadata});
      return;
    }

    const thumbMatch = pathname.match(/^\/api\/konten\/([^/]+)\/thumbnail$/);
    if (method === 'POST' && thumbMatch) {
      const body = await readJsonBody(req);
      const saved = saveEpisodeThumbnail(ROOT_DIR, decodeURIComponent(thumbMatch[1]), body.dataUrl);
      sendJson(res, 200, {ok: true, ...saved});
      return;
    }

    // Page routes
    if (method === 'GET' && pathname === '/') {
      const episodes = listEpisodes(ROOT_DIR);
      sendHtml(res, 200, renderHomePage(episodes));
      return;
    }

    if (method === 'GET' && pathname === '/konten') {
      res.writeHead(302, {Location: '/konten/'});
      res.end();
      return;
    }

    if (method === 'GET' && pathname === '/konten/') {
      const episodes = listEpisodes(ROOT_DIR);
      sendHtml(res, 200, renderListPage(episodes));
      return;
    }

    const detailMatch = pathname.match(/^\/konten\/detail\/([^/]+)\/?$/);
    if (method === 'GET' && detailMatch) {
      const code = decodeURIComponent(detailMatch[1]);
      const allEpisodes = listEpisodes(ROOT_DIR);
      const episode = allEpisodes.find((e) => e.code === code || e.folderName === code);
      if (!episode) {
        sendHtml(
          res,
          404,
          renderLayout({
            title: 'Tidak Ditemukan',
            activeNav: '',
            body: `<div class="hero"><h1>Episode #${escapeHtml(code)} tidak ditemukan</h1><p class="lead">Pastikan folder episode ada di <code>results/</code>.</p><a class="btn btn-primary" href="/konten/">← Kembali ke Daftar Konten</a></div>`,
          }),
        );
        return;
      }
      sendHtml(res, 200, renderDetailPage(episode, allEpisodes));
      return;
    }

    sendHtml(
      res,
      404,
      renderLayout({
        title: '404',
        activeNav: '',
        body: `<div class="hero"><h1>404 — Halaman tidak ditemukan</h1><p class="lead">Gunakan navigasi di atas untuk membuka <code>/</code>, <code>/konten/</code>, atau <code>/konten/detail/002</code>.</p><a class="btn btn-primary" href="/">← Kembali ke Dashboard</a></div>`,
      }),
    );
  } catch (err) {
    console.error(err);
    sendJson(res, 500, {ok: false, error: err instanceof Error ? err.message : String(err)});
  }
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(
      `\nPort ${PORT} sedang digunakan oleh proses lain.\n` +
        `Solusi:\n` +
        `  1. Jalankan dashboard di port lain: npm run dashboard -- --port 3005\n` +
        `  2. Atau pakai env var: $env:PORT=3005; npm run dashboard\n`,
    );
    process.exit(1);
  }
  console.error(err);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`YouTube Upload Studio siap!`);
  console.log(`- Dashboard      : http://localhost:${PORT}/`);
  console.log(`- Daftar Konten  : http://localhost:${PORT}/konten/`);
  console.log(`- Detail Ep. 002 : http://localhost:${PORT}/konten/detail/002`);
  console.log(`- Detail Ep. 003 : http://localhost:${PORT}/konten/detail/003`);
});
