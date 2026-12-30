import fs from 'node:fs';
import path from 'node:path';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function safeReadText(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return '';
  }
}

function safeReadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function formatMMSS(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function parseEpisodeDataFromTs(rootDir, folderName) {
  const dataDir = path.join(rootDir, 'src', 'data');
  if (!fs.existsSync(dataDir)) {
    return null;
  }
  const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.ts'));
  for (const file of files) {
    const content = safeReadText(path.join(dataDir, file));
    if (!content.includes(`id: '${folderName}'`) && !content.includes(`id: "${folderName}"`)) {
      continue;
    }

    const titleMatch = content.match(/title:\s*'([^']+)'/) || content.match(/title:\s*"([^"]+)"/);
    const title = titleMatch ? titleMatch[1] : '';
    const hasVoiceover = /^\s*voiceover:\s*'/m.test(content);
    const hasSrt = /^\s*srt:\s*'/m.test(content);

    // Parse shots to compute total duration & unique chapter timestamps
    const blocks = content.split(/\{\s*\r?\n\s*id:\s*'/).slice(1);
    let cursorSec = 0;
    const chapters = [];
    const seenChapters = new Set();
    let endCardPoints = [];
    let shotCount = 0;

    for (const block of blocks) {
      const sid = block.split("'")[0];
      if (!sid.startsWith('shot-') && !sid.startsWith('scene-')) {
        continue;
      }
      const durMatch = block.match(/durationSec:\s*([0-9.]+)/);
      if (!durMatch) {
        continue;
      }
      const dur = Number(durMatch[1]);
      shotCount += 1;

      const chMatch = block.match(/chapter:\s*'([^']+)'/);
      if (chMatch && !seenChapters.has(chMatch[1])) {
        seenChapters.add(chMatch[1]);
        chapters.push({
          label: chMatch[1],
          startSec: cursorSec,
          timestamp: formatMMSS(cursorSec),
        });
      }

      if (block.includes('endCard:')) {
        const ptsMatch = block.match(/points:\s*\[([\s\S]*?)\]/);
        if (ptsMatch) {
          endCardPoints = [...ptsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
        }
      }

      cursorSec += dur;
    }

    return {
      sourceFile: `src/data/${file}`,
      title,
      durationSec: Math.round(cursorSec),
      durationFormatted: formatMMSS(cursorSec),
      shotCount,
      chapters,
      endCardPoints,
      hasVoiceover,
      hasSrt,
    };
  }
  return null;
}

function getSlugAndCode(folderName) {
  const m = folderName.match(/^([A-Za-z]?\d{3})_(?:(\d{4}-\d{2}-\d{2})_)?(.+)$/);
  if (m) {
    return {
      code: m[1],
      date: m[2] || '',
      slug: m[3],
    };
  }
  return {
    code: folderName.slice(0, 3),
    date: '',
    slug: folderName,
  };
}

function getEpisodePresets(code, fallbackTitle, images) {
  const firstImg = images[0] || '';
  if (code === '002') {
    return {
      title: 'Kenapa Badan Cepat Lelah? Bahaya Ultra-Processed Food (UPF) yang Sering Dianggap Biasa',
      badge: 'EDUKASI KESEHATAN · MAS BUDI',
      thumbnailHeadline: 'MAKAN TIAP HARI,\nBADAN CEPAT\nLELAH?',
      thumbnailSubtext: 'Fakta Ultra-Processed Food (UPF) & Cara Mengaturnya',
      thumbnailAccent: 'crimson',
      thumbnailImage: images.includes('scene-01.jpg') ? 'scene-01.jpg' : firstImg,
      hashtags: '#UPF #UltraProcessedFood #Kesehatan #PolaMakanSeimbang #MasBudi',
      tags: 'ultra processed food, bahaya upf, makanan olahan, badan cepat lelah, pola makan seimbang, obesitas, diabetes tipe 2, hipertensi, edukasi kesehatan, mas budi',
      caption:
        'Pagi roti manis + kopi botolan, siang mi instan, sore keripik, malam minuman manis… terasa biasa, tapi kok badan cepat lapar & gampang ngantuk? Simak penjelasan lengkap soal Ultra-Processed Food (UPF) dan cara mengaturnya tanpa ekstrem bersama Mas Budi! #UPF #Kesehatan #MasBudi',
    };
  }
  if (code === '003') {
    return {
      title: 'Tahun Baru di Jogja Tanpa Terjebak Macet: 5 Tempat Wajib & Strateginya!',
      badge: 'WISATA JOGJA · MAS BUDI',
      thumbnailHeadline: 'TAHUN BARU\nDI JOGJA:\n5 TEMPAT WAJIB',
      thumbnailSubtext: 'Anti-Macet · Tugu, Malioboro, Bukit Bintang, HeHa, Kaliurang',
      thumbnailAccent: 'gold',
      thumbnailImage: images.includes('scene-05.jpg') ? 'scene-05.jpg' : firstImg,
      hashtags: '#TahunBaruJogja #Jogja #Malioboro #TuguJogja #MasBudi',
      tags: 'tahun baru di jogja, tempat tahun baru jogja, malam tahun baru yogyakarta, tugu jogja, malioboro, bukit bintang pathuk, heha sky view, kaliurang merapi, tips anti macet jogja, mas budi',
      caption:
        'Ratusan ribu orang ke Jogja demi jam 00.00, tapi nggak sedikit yang justru kejebak macet di jalan! Kenali 3 zona suasana dan 5 tempat wajib tahun baru di Jogja beserta batas waktu datang idealnya bersama Mas Budi! #TahunBaruJogja #Jogja #MasBudi',
    };
  }

  return {
    title: fallbackTitle || `Episode ${code} · Mas Budi`,
    badge: `EPISODE #${code} · MAS BUDI`,
    thumbnailHeadline: (fallbackTitle || `EPISODE ${code}`).toUpperCase().slice(0, 42),
    thumbnailSubtext: 'Edukasi & Storytelling Santai Bersama Mas Budi',
    thumbnailAccent: 'gold',
    thumbnailImage: firstImg,
    hashtags: '#Edukasi #Storytelling #MasBudi #YouTubeIndonesia',
    tags: 'edukasi, storytelling, mas budi, youtube indonesia, fakta menarik',
    caption: `${fallbackTitle || `Episode ${code}`} — simak pembahasan lengkap dan ringkasannya bersama Mas Budi! #Edukasi #MasBudi`,
  };
}

function buildDescription({title, scriptClean, remotionData, presets}) {
  const firstPara = (scriptClean || '')
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join('\n\n');

  const timestampLines = ['00:00 Pembuka'];
  if (remotionData?.chapters?.length) {
    for (const ch of remotionData.chapters) {
      timestampLines.push(`${ch.timestamp} ${ch.label}`);
    }
  }
  if (remotionData?.durationSec) {
    const endStart = Math.max(0, remotionData.durationSec - 8);
    timestampLines.push(`${formatMMSS(endStart)} Ringkasan Utama`);
  }

  const summaryBlock = remotionData?.endCardPoints?.length
    ? `\n\n📌 Poin Utama:\n${remotionData.endCardPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
    : '';

  return [
    title,
    '',
    firstPara || 'Video edukasi dan storytelling bersama Mas Budi.',
    summaryBlock.trimStart(),
    '',
    '⏱️ Timestamp:',
    ...timestampLines,
    '',
    '💬 Bagaimana menurut kalian? Tuliskan pendapat atau pilihan kalian di kolom komentar!',
    'Jangan lupa like, subscribe, dan aktifkan lonceng notifikasi agar tidak ketinggalan pembahasan menarik berikutnya bersama Mas Budi.',
    '',
    presets.hashtags,
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n')
    .trim();
}

export function buildDefaultMetadata(episode) {
  const presets = getEpisodePresets(episode.code, episode.title, episode.images);
  const description = buildDescription({
    title: presets.title,
    scriptClean: episode.scriptClean,
    remotionData: episode.remotion,
    presets,
  });

  return {
    code: episode.code,
    folderName: episode.folderName,
    slug: episode.slug,
    title: presets.title,
    badge: presets.badge,
    thumbnailHeadline: presets.thumbnailHeadline,
    thumbnailSubtext: presets.thumbnailSubtext,
    thumbnailAccent: presets.thumbnailAccent,
    thumbnailImage: presets.thumbnailImage,
    caption: presets.caption,
    description,
    hashtags: presets.hashtags,
    tags: presets.tags,
    generatedAt: new Date().toISOString(),
  };
}

export function listEpisodes(rootDir) {
  const resultsDir = path.join(rootDir, 'results');
  if (!fs.existsSync(resultsDir)) {
    return [];
  }

  const entries = fs
    .readdirSync(resultsDir, {withFileTypes: true})
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
    .sort();

  return entries.map((folderName) => {
    const {code, date, slug} = getSlugAndCode(folderName);
    const epResultsDir = path.join(resultsDir, folderName);
    const inputDir = path.join(epResultsDir, 'input');
    const outputDir = path.join(epResultsDir, 'output');
    const publicDir = path.join(rootDir, 'public', 'episodes', folderName);
    const imagesDir = path.join(publicDir, 'images');

    const scriptMd = safeReadText(path.join(inputDir, 'script.md'));
    const scriptClean =
      safeReadText(path.join(inputDir, 'script-clean.txt')) ||
      scriptMd
        .split(/\r?\n/)
        .filter((l) => l.trim() && !l.trim().startsWith('#'))
        .join('\n\n');

    const storyboard = safeReadJson(path.join(epResultsDir, 'project', 'storyboard.json'));
    const remotion = parseEpisodeDataFromTs(rootDir, folderName);

    const images = fs.existsSync(imagesDir)
      ? fs
          .readdirSync(imagesDir)
          .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
          .sort()
      : [];

    const videos = fs.existsSync(imagesDir)
      ? fs
          .readdirSync(imagesDir)
          .filter((f) => path.extname(f).toLowerCase() === '.mp4')
          .sort()
      : [];

    const hasVoiceover =
      fs.existsSync(path.join(publicDir, 'voiceover.mp3')) || Boolean(remotion?.hasVoiceover);
    const hasSrt =
      fs.existsSync(path.join(publicDir, 'subtitles.srt')) || Boolean(remotion?.hasSrt);

    const metadataPath = path.join(outputDir, 'yt-metadata.json');
    const captionFile = `${slug}_caption.txt`;
    const descFile = `${slug}_deskripsi.txt`;
    const thumbFile = `${slug}_thumbnail.png`;

    const savedMetadata = safeReadJson(metadataPath);
    const hasMetadata = Boolean(savedMetadata);
    const hasThumbnail = fs.existsSync(path.join(outputDir, thumbFile));

    const scriptHeading = (scriptMd.match(/^#\s+(.+)$/m) || [])[1] || '';
    const title =
      savedMetadata?.title ||
      remotion?.title ||
      storyboard?.title ||
      scriptHeading ||
      folderName;

    return {
      code,
      date,
      slug,
      folderName,
      title,
      scriptMd,
      scriptClean,
      storyboard,
      remotion,
      images,
      videos,
      hasVoiceover,
      hasSrt,
      hasMetadata,
      hasThumbnail,
      captionFile,
      descFile,
      thumbFile,
      outputDir,
      metadata: savedMetadata,
    };
  });
}

export function getEpisodeByCode(rootDir, code) {
  const episodes = listEpisodes(rootDir);
  return episodes.find((ep) => ep.code === code || ep.folderName === code) || null;
}

export function saveEpisodeMetadata(rootDir, code, incoming) {
  const episode = getEpisodeByCode(rootDir, code);
  if (!episode) {
    throw new Error(`Episode '${code}' tidak ditemukan.`);
  }

  fs.mkdirSync(episode.outputDir, {recursive: true});

  const base = episode.metadata || buildDefaultMetadata(episode);
  const metadata = {
    code: episode.code,
    folderName: episode.folderName,
    slug: episode.slug,
    title: String(incoming.title ?? base.title).trim(),
    badge: String(incoming.badge ?? base.badge).trim(),
    thumbnailHeadline: String(incoming.thumbnailHeadline ?? base.thumbnailHeadline).trim(),
    thumbnailSubtext: String(incoming.thumbnailSubtext ?? base.thumbnailSubtext).trim(),
    thumbnailAccent: ['gold', 'crimson', 'emerald', 'sky'].includes(incoming.thumbnailAccent)
      ? incoming.thumbnailAccent
      : base.thumbnailAccent || 'gold',
    thumbnailImage: String(incoming.thumbnailImage ?? base.thumbnailImage).trim(),
    caption: String(incoming.caption ?? base.caption).trim(),
    description: String(incoming.description ?? base.description).trim(),
    hashtags: String(incoming.hashtags ?? base.hashtags).trim(),
    tags: String(incoming.tags ?? base.tags).trim(),
    updatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(
    path.join(episode.outputDir, 'yt-metadata.json'),
    JSON.stringify(metadata, null, 2) + '\n',
    'utf8',
  );
  fs.writeFileSync(
    path.join(episode.outputDir, episode.captionFile),
    metadata.caption + '\n',
    'utf8',
  );
  fs.writeFileSync(
    path.join(episode.outputDir, episode.descFile),
    `${metadata.title}\n\n${metadata.description}\n\nTags:\n${metadata.tags}\n`,
    'utf8',
  );

  return metadata;
}

export function generateEpisodeMetadata(rootDir, code) {
  const episode = getEpisodeByCode(rootDir, code);
  if (!episode) {
    throw new Error(`Episode '${code}' tidak ditemukan.`);
  }
  const defaults = buildDefaultMetadata(episode);
  return saveEpisodeMetadata(rootDir, code, defaults);
}

export function generateAllEpisodes(rootDir) {
  const episodes = listEpisodes(rootDir);
  return episodes.map((ep) => ({
    code: ep.code,
    folderName: ep.folderName,
    metadata: generateEpisodeMetadata(rootDir, ep.code),
  }));
}

export function saveEpisodeThumbnail(rootDir, code, pngDataUrl) {
  const episode = getEpisodeByCode(rootDir, code);
  if (!episode) {
    throw new Error(`Episode '${code}' tidak ditemukan.`);
  }
  const match = String(pngDataUrl || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Format thumbnail tidak valid (harus PNG base64 data URL).');
  }
  const buffer = Buffer.from(match[1], 'base64');
  fs.mkdirSync(episode.outputDir, {recursive: true});
  const fullPath = path.join(episode.outputDir, episode.thumbFile);
  fs.writeFileSync(fullPath, buffer);
  return {
    path: `results/${episode.folderName}/output/${episode.thumbFile}`,
    url: `/media/output/${encodeURIComponent(episode.code)}/${encodeURIComponent(episode.thumbFile)}?t=${Date.now()}`,
    size: buffer.length,
  };
}
