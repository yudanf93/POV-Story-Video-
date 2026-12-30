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
      hashtags: '#UPF #UltraProcessedFood #BahayaUPF #MakananOlahan #Kesehatan #PolaMakanSeimbang #GayaHidupSehat #TipsKesehatan #EdukasiKesehatan #GiziSeimbang #Diabetes #Hipertensi #MasBudi',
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
      hashtags: '#TahunBaruJogja #Jogja #Yogyakarta #Malioboro #TuguJogja #BukitBintang #HeHaSkyView #Kaliurang #Merapi #WisataJogja #MalamTahunBaru #LiburanJogja #MasBudi',
      tags: 'tahun baru di jogja, tempat tahun baru jogja, malam tahun baru yogyakarta, tugu jogja, malioboro, bukit bintang pathuk, heha sky view, kaliurang merapi, tips anti macet jogja, mas budi',
      caption:
        'Ratusan ribu orang ke Jogja demi jam 00.00, tapi nggak sedikit yang justru kejebak macet di jalan! Kenali 3 zona suasana dan 5 tempat wajib tahun baru di Jogja beserta batas waktu datang idealnya bersama Mas Budi! #TahunBaruJogja #Jogja #MasBudi',
    };
  }

  if (code === 'S001') {
    return {
      title: '3 Januari Bumi Paling Dekat Matahari, Panas Ekstrem?',
      badge: 'SHORTS SAINS · MAS BUDI',
      thumbnailHeadline: '3 JANUARI:\nBUMI DEKAT\nMATAHARI!',
      thumbnailSubtext: 'Hoax Panas Ekstrem? Cek Fakta BMKG + Bonus Venus & Meteor',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #Perihelion #Perihelion2027 #FaktaSains #BMKG #BintangKejora #Venus #HujanMeteor #Quadrantid #AstronomiIndonesia #CekFakta #InfoMasBudi #YouTubeShorts',
      tags: 'perihelion 3 januari 2027, bumi paling dekat matahari, hoax panas ekstrem, bmkg perihelion, bintang kejora venus, hujan meteor quadrantid, fenomena langit januari 2027, fakta sains, info mas budi, shorts indonesia',
      caption:
        'Katanya 3 Januari 2027 Bumi paling dekat Matahari dan bakal panas ekstrem — hoax! BMKG memastikan ini fenomena rutin Perihelion (selisih jarak cuma ~3%), malah ada bonus Venus terang & Hujan Meteor Quadrantid! #Shorts #Perihelion #BMKG #InfoMasBudi',
    };
  }

  if (code === 'S002') {
    return {
      title: 'Tahun Baru di Jogja Paling Seru di Mana Aja? (5 Spot!)',
      badge: 'SHORTS WISATA · MAS BUDI',
      thumbnailHeadline: 'TAHUN BARU\nDI JOGJA:\n5 SPOT SERU!',
      thumbnailSubtext: 'Tugu, Malioboro, Bukit Bintang, HeHa & Kaliurang',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #TahunBaruJogja #Jogja #Yogyakarta #Malioboro #TuguJogja #BukitBintang #HeHaSkyView #Kaliurang #WisataJogja #MalamTahunBaru #InfoMasBudi #YouTubeShorts',
      tags: 'tahun baru di jogja, tempat tahun baru jogja, malam tahun baru yogyakarta, tugu jogja, malioboro, bukit bintang pathuk, heha sky view, kaliurang merapi, wisata jogja, info mas budi, shorts indonesia',
      caption:
        'Rayakan malam tahun baru di Jogja? Ini 5 spot wajib paling seru dari pusat kota hingga perbukitan: Tugu Pal Putih, Malioboro, Bukit Bintang, HeHa Sky View, dan Kaliurang! #Shorts #TahunBaruJogja #Jogja #InfoMasBudi',
    };
  }

  if (code === 'S003') {
    return {
      title: 'Tahun Baru di Jakarta Paling Seru di Mana Aja? (5 Spot!)',
      badge: 'SHORTS WISATA · MAS BUDI',
      thumbnailHeadline: 'TAHUN BARU\nDI JAKARTA:\n5 SPOT SERU!',
      thumbnailSubtext: 'Bundaran HI, Monas, Ancol, TMII, Kota Tua & PIK',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #TahunBaruJakarta #Jakarta #BundaranHI #CarFreeNight #Monas #Ancol #TMII #KotaTuaJakarta #PIK #MalamTahunBaru #InfoMasBudi #YouTubeShorts',
      tags: 'tahun baru jakarta, tempat tahun baru di jakarta, malam tahun baru jakarta 2027, bundaran hi tahun baru, car free night sudirman thamrin, monas tahun baru, ancol tahun baru, tmii, kota tua fatahillah, pik tahun baru, info mas budi, shorts indonesia',
      caption:
        'Bingung cari tempat malam tahun baru di Jakarta? Ini 5 titik paling meriah: Bundaran HI Car Free Night, Monas, Ancol, TMII, hingga Kota Tua & PIK! #Shorts #TahunBaruJakarta #BundaranHI #InfoMasBudi',
    };
  }

  if (code === 'S004') {
    return {
      title: 'UMP 2027 Naik & Tarif Baru Transportasi Jakarta: Untung atau Impas?',
      badge: 'SHORTS EKONOMI · MAS BUDI',
      thumbnailHeadline: 'UMP 2027 NAIK,\nTARIF BERUBAH:\nUNTUNG / IMPAS?',
      thumbnailSubtext: 'TJ Max Rp5.000 · Integrasi Max Rp10.000 · UMP Rp6,13 Jt',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #UMPJakarta2027 #UMP2027 #TarifTransjakarta #Transjakarta #MRTJakarta #LRTJakarta #IntegrasiTransportasi #JakLingko #PekerjaJakarta #EkonomiIndonesia #InfoMasBudi #YouTubeShorts',
      tags: 'ump dki jakarta 2027, ump 2027 naik, tarif integrasi transportasi jakarta, tarif transjakarta 5000, tarif mrt lrt transjakarta 10000, 2 januari 2027 jakarta, ongkos pekerja jakarta, jaklingko 2027, langganan transjakarta 200 ribu, info mas budi, shorts indonesia',
      caption:
        'UMP DKI 2027 naik 7,10% jadi Rp6,13 juta (+Rp407 ribu/bulan), sementara mulai 2 Januari tarif Transjakarta max Rp5.000/3 jam & integrasi antarmoda max Rp10.000/3 jam. Sebenarnya pekerja makin untung atau impas? #Shorts #UMPJakarta2027 #TarifTransjakarta #InfoMasBudi',
    };
  }

  if (code === 'S005') {
    return {
      title: 'Perputaran Uang Konser BTS Hampir Rp2,8 T, Tapi Utang Paylater Naik 24,9%!',
      badge: 'SHORTS EKONOMI · MAS BUDI',
      thumbnailHeadline: 'KONSER BTS Rp2,8 T,\nPAYLATER NAIK\n24,9%!',
      thumbnailSubtext: 'Efek Ekonomi GBK vs Data Utang Paylater OJK Rp32,13 T',
      thumbnailAccent: 'crimson',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #KonserBTS #BTSJakarta #BTSArirang #GBK #Paylater #UtangPaylater #OJK #Pinjol #LiterasiKeuangan #EkonomiIndonesia #InfoMasBudi #YouTubeShorts',
      tags: 'konser bts jakarta, perputaran uang konser bts 2,8 triliun, bts world tour arirang gbk, utang paylater ojk 24,9 persen, paylater perbankan 32,13 triliun, ekonomi konser jakarta, fomo paylater, literasi keuangan, info mas budi, shorts indonesia',
      caption:
        'Perputaran uang konser BTS di Jakarta tembus hampir Rp2,8 triliun (~180 ribu penonton), tapi di sisi lain data OJK mencatat utang paylater perbankan naik 24,9% jadi Rp32,13 triliun! Kamu tim nabung dulu atau gas paylater? #Shorts #KonserBTS #Paylater #OJK #InfoMasBudi',
    };
  }

  if (code === 'S006') {
    return {
      title: 'Zero ODOL Mulai 6 Januari: Jalanan Makin Aman, Tapi Harga Sembako Naik?',
      badge: 'SHORTS KEBIJAKAN · MAS BUDI',
      thumbnailHeadline: 'ZERO ODOL\n6 JANUARI:\nSEMBAKO NAIK?',
      thumbnailSubtext: 'Rugi Jalan Rp43 T vs Biaya Logistik +4,58% (Inflasi 0,16%)',
      thumbnailAccent: 'crimson',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #ZeroODOL #TrukODOL #ETLE #TilangETLE #HargaSembako #LogistikIndonesia #Kemenhub #KeselamatanJalan #KebijakanPublik #BeritaTerbaru #InfoMasBudi #YouTubeShorts',
      tags: 'zero odol 2027, 6 januari zero odol, truk kelebihan muatan, tilang etle truk odol, weight in motion, dampak zero odol harga sembako, kerugian jalan 43 triliun, biaya logistik naik 4,58 persen, keselamatan jalan raya, info mas budi, shorts indonesia',
      caption:
        'Mulai 6 Januari 2027 truk kelebihan muatan resmi ditindak lewat operasi gabungan & tilang ETLE! Negara rugi Rp43 triliun/tahun akibat jalan rusak, sementara biaya logistik naik sementara ~4,58% (inflasi bulanan 0,01%–0,16%). Kamu setuju Zero ODOL tegas? #Shorts #ZeroODOL #ETLE #HargaSembako #InfoMasBudi',
    };
  }

  if (code === 'S007') {
    return {
      title: 'Info Diskon Akhir Tahun: Gas Jangan Sampai Ketinggalan!',
      badge: 'SHORTS PROMO · MAS BUDI',
      thumbnailHeadline: 'DISKON BESAR\nAKHIR TAHUN:\nUP TO 80%!',
      thumbnailSubtext: 'KAI 30% · Pesawat · Tol 30% · Great Sale 400 Mal · Kuliner',
      thumbnailAccent: 'emerald',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #DiskonAkhirTahun #PromoNataru #GreatSale #BINAGreatSale #DiskonKAI #DiskonTol #DiskonPesawat #PromoKuliner #LateNightSale #InfoDiskon #InfoMasBudi #YouTubeShorts',
      tags: 'diskon akhir tahun 2026, promo nataru 2026 2027, diskon tiket kereta kai 30 persen, diskon pesawat ppn dtp, diskon tarif tol 30 persen, diskon pelni 30 persen, bina indonesia great sale, promo makanan akhir tahun, late night sale mal, info mas budi, shorts indonesia',
      caption:
        'Jangan sampai ketinggalan! Deretan diskon besar akhir tahun 2026 – awal Jan 2027: KAI 30%, Pesawat PPN DTP 11% + diskon bandara 50%, Tol & PELNI 30%, BINA Great Sale 400 mal s/d 50%, plus promo kuliner! Cek S&K sebelum kuota habis! #Shorts #DiskonAkhirTahun #InfoMasBudi',
    };
  }

  return {
    title: fallbackTitle || `Episode ${code} · Mas Budi`,
    badge: `EPISODE #${code} · MAS BUDI`,
    thumbnailHeadline: (fallbackTitle || `EPISODE ${code}`).toUpperCase().slice(0, 42),
    thumbnailSubtext: 'Edukasi & Storytelling Santai Bersama Mas Budi',
    thumbnailAccent: 'gold',
    thumbnailImage: firstImg,
    hashtags: '#Shorts #Edukasi #Storytelling #FaktaMenarik #InfoTerbaru #BeritaIndonesia #EdukasiIndonesia #TipsHarian #MasBudi #InfoMasBudi #YouTubeIndonesia #YouTubeShorts',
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

  const summaryBlock = remotionData?.endCardPoints?.length
    ? `\n\n📌 Poin Utama:\n${remotionData.endCardPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
    : '';

  return [
    title,
    '',
    firstPara || 'Video edukasi dan storytelling bersama Mas Budi.',
    summaryBlock.trimStart(),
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
