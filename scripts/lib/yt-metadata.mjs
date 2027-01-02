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
      title: '5 Spot Tahun Baru Jakarta Paling Meriah — Pilih Mana?',
      badge: 'SHORTS WISATA · MAS BUDI',
      thumbnailHeadline: 'BUNDARAN HI\nATAU ANCOL?',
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
      title: 'UMP 2027 Naik & Tarif TJ–MRT–LRT Baru: Untung atau Impas?',
      badge: 'SHORTS EKONOMI · MAS BUDI',
      thumbnailHeadline: '+Rp407 RIBU,\nMAKIN HEMAT?',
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
      title: 'Konser BTS Rp2,8 T, Tapi Utang Paylater Naik 24,9% — Kok?',
      badge: 'SHORTS EKONOMI · MAS BUDI',
      thumbnailHeadline: 'NABUNG DULU\nATAU FOMO?',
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
      title: 'Zero ODOL 6 Januari: Jalan Aman, Tapi Harga Sembako Naik?',
      badge: 'SHORTS KEBIJAKAN · MAS BUDI',
      thumbnailHeadline: 'TRUK RAKSASA\nDILARANG TOTAL!',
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
      title: 'Diskon Akhir Tahun 2026: KAI 30%, Tol 30% & 400 Mal Sale!',
      badge: 'SHORTS PROMO · MAS BUDI',
      thumbnailHeadline: 'PROMO NATARU\nHEMAT 80%!',
      thumbnailSubtext: 'KAI 30% · Pesawat · Tol 30% · Great Sale 400 Mal · Kuliner',
      thumbnailAccent: 'emerald',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #DiskonAkhirTahun #PromoNataru #GreatSale #BINAGreatSale #DiskonKAI #DiskonTol #DiskonPesawat #PromoKuliner #LateNightSale #InfoDiskon #InfoMasBudi #YouTubeShorts',
      tags: 'diskon akhir tahun 2026, promo nataru 2026 2027, diskon tiket kereta kai 30 persen, diskon pesawat ppn dtp, diskon tarif tol 30 persen, diskon pelni 30 persen, bina indonesia great sale, promo makanan akhir tahun, late night sale mal, info mas budi, shorts indonesia',
      caption:
        'Jangan sampai ketinggalan! Deretan diskon besar akhir tahun 2026 – awal Jan 2027: KAI 30%, Pesawat PPN DTP 11% + diskon bandara 50%, Tol & PELNI 30%, BINA Great Sale 400 mal s/d 50%, plus promo kuliner! Cek S&K sebelum kuota habis! #Shorts #DiskonAkhirTahun #InfoMasBudi',
    };
  }

  if (code === 'S008') {
    return {
      title: 'Gempa M 6,4 Trenggalek Terasa ke Bali: Kenapa Tak Tsunami?',
      badge: 'SHORTS SAINS · MAS BUDI',
      thumbnailHeadline: 'KEDALAMAN 71 KM:\nAMAN!',
      thumbnailSubtext: 'Gempa Menengah Intraslab · Data Resmi BMKG 31 Des 2026',
      thumbnailAccent: 'sky',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #GempaTrenggalek #GempaHariIni #BMKG #InfoBMKG #GempaJatim #GempaBali #EdukasiGempa #Intraslab #TidakBerpotensiTsunami #FaktaSains #InfoMasBudi #YouTubeShorts',
      tags: 'gempa trenggalek hari ini, gempa trenggalek 31 desember 2026, gempa m 6.4 trenggalek, gempa m 6.8 trenggalek, kenapa gempa trenggalek tidak tsunami, gempa intraslab 71 km, bmkg gempa trenggalek, gempa terasa di bali ntt, info bmkg, info mas budi, shorts indonesia',
      caption:
        'Gempa 31 Desember 2026 di laut tenggara Trenggalek (update BMKG M 6,4 / awal M 6,8) terasa sampai Bali & NTT, tapi tidak berpotensi tsunami! Kuncinya ada di kedalaman 71 km (gempa menengah intraslab). Di kotamu terasa kencang atau halus? #Shorts #GempaTrenggalek #BMKG #InfoMasBudi',
    };
  }

  if (code === 'S009') {
    return {
      title: 'STNK Wajib Balik Nama 1 Januari 2027: Benar Gratis?',
      badge: 'SHORTS KEBIJAKAN · MAS BUDI',
      thumbnailHeadline: 'TANPA KTP LAMA,\nDITOLAK!',
      thumbnailSubtext: 'Perpol 7/2021 · BBNKB II Rp0, Tapi PNBP Tetap Bayar',
      thumbnailAccent: 'crimson',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #BalikNamaSTNK #STNK2027 #PajakKendaraan #Samsat #BBNKBGratis #MotorBekas #MobilBekas #AturanBaru2027 #Perpol7Tahun2021 #OtomotifIndonesia #InfoMasBudi #YouTubeShorts',
      tags: 'stnk wajib balik nama 1 januari 2027, pajak stnk tanpa ktp pemilik lama, perpol 7 tahun 2021 pasal 61, bbnkb ii gratis uu hkpd, biaya balik nama motor bekas 2027, biaya pnbp stnk bpkb baru, syarat balik nama samsat, aturan baru 1 januari 2027, info mas budi, shorts indonesia',
      caption:
        'Mulai 1 Januari 2027 relaksasi pajak STNK tanpa KTP pemilik lama berakhir (Perpol 7/2021). BBNKB II memang sudah Rp0 (UU HKPD), tapi biaya PNBP STNK, BPKB, & pelat nomor tetap bayar! Kendaraanmu sudah atas nama sendiri? #Shorts #BalikNamaSTNK #Samsat #InfoMasBudi',
    };
  }

  if (code === 'S010') {
    return {
      title: 'Harga BBM & Listrik PLN 1 Januari 2027: Naik atau Tetap?',
      badge: 'SHORTS EKONOMI · MAS BUDI',
      thumbnailHeadline: 'DOMPET AWAL TAHUN:\nAMAN!',
      thumbnailSubtext: 'Pertalite Rp10 Rb · Pertamax Rp15.950 · Listrik Q1 Tetap',
      thumbnailAccent: 'emerald',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #HargaBBM #BBM2027 #Pertamina #Pertalite #Pertamax #TarifListrik #PLN #Listrik2027 #EkonomiIndonesia #InfoTerbaru #InfoMasBudi #YouTubeShorts',
      tags: 'harga bbm 1 januari 2027, harga bbm pertamina januari 2027, pertalite pertamax 2027, tarif listrik pln januari 2027, tarif listrik kuartal 1 2027, bbm naik atau tetap 2027, pln naik atau tidak 2027, mypertamina, info mas budi, shorts indonesia',
      caption:
        'Cek bukti resminya! Per 1 Januari 2027, Pertamina tidak mengubah harga BBM (Pertalite Rp10.000/L, Pertamax Rp15.950/L) dan tarif listrik PLN Kuartal I 2027 juga tetap! Di rumahmu bensin atau token listrik yang paling cepat habis? #Shorts #HargaBBM #PLN #InfoMasBudi',
    };
  }

  if (code === 'S011') {
    return {
      title: 'Tanggal Merah Januari 2027: Trik 1 Cuti Jadi Libur 5 Hari!',
      badge: 'SHORTS TIPS · MAS BUDI',
      thumbnailHeadline: 'SKB 3 MENTERI:\nHARPITNAS!',
      thumbnailSubtext: '1 Jan Tahun Baru · 5 Jan Isra Mikraj · 0 Cuti Bersama',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #TanggalMerah2027 #Januari2027 #LiburNasional2027 #CutiBersama2027 #SKB3Menteri #LongWeekend #Harpitnas #IsraMikraj2027 #TipsCuti #InfoPekerja #InfoMasBudi #YouTubeShorts',
      tags: 'tanggal merah januari 2027, cuti bersama januari 2027, skb 3 menteri 2027, skb 1205 tahun 2026, isra mikraj 5 januari 2027, strategi long weekend januari 2027, harpitnas januari 2027, libur nasional 2027, info mas budi, shorts indonesia',
      caption:
        'Berdasarkan SKB 3 Menteri 2027 (No. 1205, 3, & 2 Tahun 2026), Januari 2027 punya 2 tanggal merah (1 Jan Tahun Baru & 5 Jan Isra Mikraj) dan 0 cuti bersama. Ambil cuti 1 hari di Senin 4 Jan = libur panjang 5 hari! Tim cuti atau masuk kerja? #Shorts #TanggalMerah2027 #SKB3Menteri #InfoMasBudi',
    };
  }

  if (code === 'S012') {
    return {
      title: 'Tier List 6 Sosis Populer: Daging 50% vs Air Urutan #1!',
      badge: 'SHORTS EDUKASI · PART 1',
      thumbnailHeadline: 'CEK LABEL\nBELAKANG!',
      thumbnailSubtext: 'So Nice · Champ · Kimbo · Fiesta · Belfoods · Kanzler',
      thumbnailAccent: 'gold',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #TierListSosis #SosisPopuler #Kanzler #KimboProbites #Belfoods #Fiesta #Champ #SoNice #CekLabel #UPF #InfoMasBudi #YouTubeShorts',
      tags: 'tier list sosis populer indonesia, perbandingan komposisi sosis, kanzler beef cocktail, kimbo probites 46 persen, fiesta ready to go keju, belfoods sosis ayam 50 persen, sosis champ 30 persen, so nice 20 persen, cek label kemasan sosis, ultra processed food indonesia, info mas budi, shorts indonesia',
      caption:
        'Bedah asli foto label belakang 6 sosis populer! Ada yang daging ayam 50% di urutan pertama (Belfoods), ada yang ayam 49,39% + keju 7,84% (Fiesta), Kimbo Probites 46%+2%, Kanzler urutan #1 daging sapi, sampai Champ & So Nice yang urutan #1-nya air. Sosis favoritmu apa? Lanjut Part 2 ya! #Shorts #TierListSosis #CekLabel #InfoMasBudi',
    };
  }

  if (code === 'S013') {
    return {
      title: 'Bahaya Makan Sosis UPF Tiap Hari: Cek Natrium 54% AKG!',
      badge: 'SHORTS KESEHATAN · PART 2',
      thumbnailHeadline: 'AWAS GARAM\nTERSEMBUNYI!',
      thumbnailSubtext: 'Belfoods 870 mg · Kanzler 350 mg · Natrium Nitrit & MSG',
      thumbnailAccent: 'crimson',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #BahayaUPF #UltraProcessedFood #BahayaSosis #NatriumTinggi #Hipertensi #CekLabelGizi #MakananOlahan #EdukasiKesehatan #GayaHidupSehat #TipsSehat #InfoMasBudi #YouTubeShorts',
      tags: 'bahaya makan sosis tiap hari, bahaya ultra processed food indonesia, kandungan garam sosis belfoods 870 mg, kandungan natrium kanzler 350 mg, natrium nitrit pengawet sosis, bahaya natrium tinggi hipertensi, tips batasi upf harian, edukasi label gizi, info mas budi, shorts indonesia',
      caption:
        'Part 2: Bukan cuma persentase daging, cek juga natrium dan pengawet di balik kemasan sosis! Belfoods 100 g tembus 870 mg garam (54% AKG), Kanzler 50 g 350 mg garam (24% AKG) + lemak jenuh 24%, plus natrium nitrit, MSG, & pewarna sintetik di varian ekonomis. Dalam seminggu makan sosis berapa kali? #Shorts #BahayaUPF #CekLabelGizi #InfoMasBudi',
    };
  }

  if (code === 'S014') {
    return {
      title: '10 Juta Turis ke Jogja: TPS Penuh, Sampah 400 Ton/Hari!',
      badge: 'SHORTS LINGKUNGAN · PART 1',
      thumbnailHeadline: 'MALIOBORO RAMAI,\nLIMBAH NUMPUK!',
      thumbnailSubtext: 'IDN Times · DLH Kota Yogyakarta · Lanjut Part 2 PSEL',
      thumbnailAccent: 'crimson',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #SampahJogja #TPSJogja #Malioboro #WisataJogja #LiburNataru #Yogyakarta #PilahSampah #WisatawanBijak #LingkunganHidup #InfoJogja #InfoMasBudi #YouTubeShorts',
      tags: 'sampah jogja liburan tahun baru, 10 juta wisatawan yogyakarta nataru, malioboro ramai tahun baru, tps jogja penuh, volume sampah kota jogja 400 ton, dlh kota yogyakarta sampah nataru, wisatawan bijak pilah sampah, darurat sampah jogja, info mas budi, shorts indonesia',
      caption:
        'Liburan usai tapi sampahnya tinggal! Sekitar 10 juta pergerakan orang masuk & melintasi Jogja saat Nataru, Malioboro padat merayap, dan sampah harian Kota Jogja naik dari 300 menjadi 400 ton (+~10 ton malam Tahun Baru). Ayo jadi wisatawan bijak dalam memilah sampah! Lanjut Part 2 soal proyek PSEL Rp3 triliun. #Shorts #SampahJogja #Malioboro #InfoMasBudi',
    };
  }

  if (code === 'S015') {
    return {
      title: 'Proyek PSEL Jogja Rp3 T: 1.000 Ton Sampah Jadi Listrik!',
      badge: 'SHORTS ENERGI · PART 2',
      thumbnailHeadline: 'SOLUSI MODERN\nPIYUNGAN 2028!',
      thumbnailSubtext: 'BPK DIY · 18–20 MW Listrik PLN · enertaprima.com',
      thumbnailAccent: 'emerald',
      thumbnailImage: firstImg,
      hashtags: '#Shorts #PSELJogja #SampahJadiListrik #TPAPiyungan #BPKDIY #Danantara #PLN #EnergiTerbarukan #Yogyakarta #SolusiSampah #KotaBersih #InfoMasBudi #YouTubeShorts',
      tags: 'proyek psel yogyakarta rp3 triliun, pengolahan sampah menjadi energi listrik jogja, bpk diy psel piyungan, kapasitas 1000 ton sampah per hari, listrik 18 20 mw pln, moving grate incineration enertaprima, danantara psel diy, perpres 109 tahun 2025, solusi sampah kota besar indonesia, info mas budi, shorts indonesia',
      caption:
        'Part 2: Proyek PSEL Yogyakarta di lahan 5,7 ha sebelah TPA Piyungan bernilai Rp2,5–3 triliun! Mengolah 1.000 ton sampah/hari (Jogja, Sleman, Bantul) menjadi 18–20 MW listrik PLN (~15.000 rumah). Sumber diagram cara kerja: enertaprima.com. Kota mana lagi yang butuh PSEL seperti Jogja? #Shorts #PSELJogja #SampahJadiListrik #InfoMasBudi',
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

// --- CTR Packaging & Hook Audit (adapted from Jakeschincariol/youtube-agent-skill, MIT License) ---

const AUDIT_ALLOWED_ACRONYMS = new Set([
  'UPF', 'UMP', 'TJ', 'MRT', 'LRT', 'ODOL', 'ETLE', 'BTS', 'OJK', 'BMKG',
  'KAI', 'PPN', 'DTP', 'GBK', 'PIK', 'TMII', 'DKI', 'BINA', 'PELNI', 'KBBI',
  'AI', 'DIY', 'RI', 'BI', 'BPS', 'POV', 'BBM', 'FNB', 'SK', 'UMKM', 'IDR',
  'CCTV', 'GPS', 'VPN', 'URL', 'WIM', 'KRL', 'PBB', 'QRIS', 'PNS', 'ASN',
]);

const AUDIT_STOPWORDS_ID = new Set([
  'di', 'ke', 'dari', 'dan', 'yang', 'ini', 'itu', 'untuk', 'atau', 'tapi',
  'dengan', 'pada', 'adalah', 'ada', 'bisa', 'jadi', 'akan', 'saat', 'nya',
  'aja', 'saja', 'dalam', 'juga', 'tidak', 'nggak', 'gak', 'masih', 'lebih',
  'paling', 'mulai', 'baru', 'bukan', 'bikin', 'sampai', 'seru', 'mana',
  'apa', 'siapa', 'kenapa', 'kok', 'rp', 'jt', 't', 's', 'd',
]);

function tokenizeSignificantId(text) {
  const cleaned = String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const out = [];
  const seen = new Set();
  for (const tok of cleaned.split(/\s+/)) {
    if (tok.length < 2 || AUDIT_STOPWORDS_ID.has(tok) || seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
  }
  return out;
}

export function extractFirstHook(scriptClean) {
  const lines = [];
  for (const rawLine of String(scriptClean || '').split(/\r?\n/)) {
    const s = rawLine.trim();
    if (!s || s.startsWith('#') || s.startsWith('---') || s.startsWith('>')) continue;
    if (/^(?:sumber|referensi|catatan)\s*:/i.test(s)) break;
    if (/^(?:assalamualaikum|waalaikum|halo,?\s*sobat\s+youtube)/i.test(s) && lines.length === 0) {
      continue;
    }
    const clean = s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1');
    lines.push(clean);
    if (lines.join(' ').split(/\s+/).length >= 28) break;
  }
  const joined = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (!joined) return '';
  const parts = joined.split(/(?<=[.!?])\s+/);
  let chosen = parts[0] || '';
  if (chosen.split(/\s+/).length < 12 && parts.length > 1) {
    const combined = `${parts[0]} ${parts[1]}`;
    if (combined.split(/\s+/).length <= 38) chosen = combined;
  }
  return chosen.trim();
}

export function auditEpisodePackaging({title = '', thumbnailHeadline = '', scriptClean = '', description = '', hashtags = ''}) {
  const t = String(title || '').replace(/\s+/g, ' ').trim();
  const th = String(thumbnailHeadline || '').replace(/\s+/g, ' ').trim();
  const desc = String(description || '');
  const hashStr = String(hashtags || '');

  let score = 100;
  const issues = [];
  const add = (level, message, penalty = 0) => {
    score -= penalty;
    issues.push({level, message, penalty});
  };

  // Title length
  const titleLen = t.length;
  if (titleLen > 100) add('FAIL', `Judul ${titleLen} karakter (melebihi batas keras YouTube 100 karakter).`, 30);
  else if (titleLen > 65) add('WARN', `Judul ${titleLen} karakter (ideal desktop ≤60, aman ≤65).`, 10);
  else add('PASS', `Panjang judul ideal (${titleLen} karakter).`);

  // Front-loading & mobile preview
  const mobilePreview = titleLen > 40 ? `${t.slice(0, 40).trimEnd()}...` : t;
  const first40 = t.slice(0, 40);
  const concreteRe = /(?:\d+|rp\s*\d+|%|persen|\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b|\b(?:ump|ojk|bmkg|kai|bts|odol|etle|tj|mrt|lrt|transjakarta|jogja|jakarta|upf|kamojang|malioboro|tugu|gbk|paylater|pelni|bina)\b)/i;
  if (/^\s*(?:video\s+ini|penjelasan\s+tentang|pembahasan|episode\s+\d+|selamat\s+datang|mari\s+kita)/i.test(first40)) {
    add('WARN', '40 karakter pertama dibuka frasa lemah — taruh subjek/angka di depan.', 10);
  } else if (!concreteRe.test(first40) && !first40.includes('?')) {
    add('WARN', '40 karakter pertama belum memuat angka/entitas/tanda tanya kuat.', 10);
  } else {
    add('PASS', '40 karakter pertama langsung menampilkan inti topik.');
  }

  // Concrete signal
  if (!concreteRe.test(t)) add('WARN', 'Tambahkan angka, tanggal, persen, atau nama entitas spesifik di judul.', 10);

  // ALL-CAPS
  const capsWords = (t.match(/\b[A-Z]{3,}\b/g) || []).filter((w) => !AUDIT_ALLOWED_ACRONYMS.has(w));
  if (capsWords.length > 2) {
    add('WARN', `Terlalu banyak ALL-CAPS non-akronim: ${capsWords.join(', ')} (maks. 2).`, 8);
  }

  // Banned clickbait
  const banned = t.match(/\b(?:halo\s+guys|luar\s+biasa\s+banget|auto\s+kaya|dijamin\s+100%|gak\s+bakal\s+percaya|mencengangkan|wajib\s+banget|viral\s+banget)\b/gi);
  if (banned) {
    add('FAIL', `Mengandung kata terlarang/clickbait: ${[...new Set(banned.map((x) => x.toLowerCase()))].join(', ')}.`, 15);
  }

  // Thumbnail checks
  const thumbWords = th ? th.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)) : [];
  const thumbWordCount = thumbWords.length;
  let duplicateWords = [];
  if (th) {
    if (thumbWordCount > 6) add('FAIL', `Teks thumbnail ${thumbWordCount} kata (target ≤4 kata).`, 16);
    else if (thumbWordCount > 4) add('WARN', `Teks thumbnail ${thumbWordCount} kata (ideal maks. 4 kata).`, 8);
    else add('PASS', `Teks thumbnail ringkas (${thumbWordCount} kata).`);

    const tSet = new Set(tokenizeSignificantId(t));
    const thTokens = tokenizeSignificantId(th);
    duplicateWords = thTokens.filter((w) => tSet.has(w));
    const ratio = thTokens.length ? duplicateWords.length / thTokens.length : 0;
    if (duplicateWords.length >= 3 || (duplicateWords.length >= 2 && ratio >= 0.5)) {
      add('FAIL', `Duplikasi judul & thumbnail (${duplicateWords.join(', ')}). Gunakan teks thumbnail pelengkap!`, 20);
    } else if (duplicateWords.length >= 2 || ratio >= 0.35) {
      add('WARN', `Ada kata berulang judul vs thumbnail (${duplicateWords.join(', ')}).`, 10);
    } else {
      add('PASS', 'Judul & thumbnail saling melengkapi (duplikasi minimal).');
    }
  }

  // Hashtag count
  const hashtagMatches = hashStr.match(/#[A-Za-z0-9_]+/g) || [];
  const hashtagCount = hashtagMatches.length;
  if (hashtagCount > 15) add('WARN', `Hashtag ${hashtagCount} (batas aman YouTube ≤15 agar tidak dianggap spam).`, 8);
  else if (hashtagCount < 5) add('WARN', `Hashtag hanya ${hashtagCount} (rekomendasi 10–14 hashtag relevan).`, 4);
  else add('PASS', `Jumlah hashtag aman & optimal (${hashtagCount}/15).`);

  // SEO 2-line above-the-fold check
  const firstTwoLines = desc.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2).join(' ');
  const foldTokens = new Set(tokenizeSignificantId(firstTwoLines));
  const titleTokens = tokenizeSignificantId(t);
  const seoHits = titleTokens.filter((w) => foldTokens.has(w));
  const seoFirstTwoLinesOk = seoHits.length >= Math.min(2, titleTokens.length);
  if (seoFirstTwoLinesOk) add('PASS', `SEO 2 baris pertama deskripsi memuat kata kunci utama (${seoHits.slice(0, 4).join(', ')}).`);
  else add('WARN', '2 baris pertama deskripsi belum memuat ≥2 kata kunci utama dari judul.', 6);

  const packagingScore = Math.max(0, Math.min(100, score));
  const packagingVerdict = packagingScore >= 80 ? 'SIAP UPLOAD' : packagingScore >= 60 ? 'PERLU POLES' : 'REVISI PACKAGING';

  // Hook score
  const firstHook = extractFirstHook(scriptClean);
  const lowHook = firstHook.toLowerCase();
  const hWords = firstHook ? firstHook.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length : 0;
  const clamp = (v) => Math.round(Math.max(0, Math.min(100, v)));
  const countMatches = (re) => (lowHook.match(re) || []).length;

  const dims = {
    SPECIFICITY: clamp(
      32 +
      Math.min(34, countMatches(/(?:\brp\s*\d[\d.,]*|\d+[.,]?\d*\s*(?:%|persen|ribu|rb|juta|jt|miliar|triliun|t|jam|hari|tahun|meter|mal|spot|tempat)\b|\b\d+\b)/g) * 18) +
      Math.min(16, countMatches(/\b(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b/g) * 10) +
      Math.min(26, countMatches(/\b(?:ump|ojk|bmkg|kai|bts|odol|etle|tj|mrt|lrt|transjakarta|pelni|gbk|bina|upf|kemenhub|bps|bi|dki|jogja|yogyakarta|jakarta|kamojang|venus|paylater)\b/g) * 13) -
      countMatches(/\b(?:hal\s+menarik|sesuatu\s+yang|banyak\s+orang\s+bilang|info\s+penting)\b/g) * 18
    ),
    ADDRESS: clamp(
      38 +
      Math.min(38, countMatches(/\b(?:kamu|kalian|sobat|kita|dompetmu|gajimu|pekerja|warga|keluarga)\b/g) * 22) +
      Math.min(30, countMatches(/\b(?:bayangkan|jangan\s+sampai|mulai|cek|hati-hati|simak|bingung|siap-siap|waspada)\b/g) * 20) -
      (/^\s*(?:halo\s+guys|hai\s+semuanya|selamat\s+datang|assalamualaikum|di\s+video\s+kali\s+ini|kembali\s+lagi\s+bersama)/i.test(lowHook) ? 32 : 0)
    ),
    STAKES: clamp(30 + Math.min(70, countMatches(/\b(?:rugi|untung|impas|naik|turun|utang|paylater|bahaya|hoax|hoaks|diskon|promo|gratis|ketinggalan|macet|dilarang|tilang|sembako|hemat|lelah|penyakit|aman|panas\s+ekstrem|seru|salah\s+pilih|tembus|habis|bengkak|rusak|fomo|jebakan)\b/g) * 23)),
    CURIOSITY: clamp(32 + Math.min(52, countMatches(/(?:\?|\btapi\b|\bnamun\b|\bpadahal\b|\bbenarkah\b|\bkenapa\b|\bmengapa\b|\bkok\b|\bternyata\b|\bsebenarnya\b|\batau\b|\bbukan\b|\bjangan\b|\brahasia\b|\bhampir\b|\bresmi\b|\bpaling\b|\bjustru\b|\bkatanya\b|—|\.\.\.)/g) * 17) + (firstHook.includes('?') ? 18 : 0)),
    BREVITY: hWords >= 10 && hWords <= 26 ? 100 : (hWords >= 7 && hWords <= 9 ? 82 : (hWords >= 27 && hWords <= 34 ? 80 : (hWords < 7 ? Math.max(25, 40 + hWords * 6) : Math.max(20, 80 - (hWords - 34) * 3)))),
  };
  const dimEntries = Object.entries(dims);
  const mean = dimEntries.reduce((a, [, v]) => a + v, 0) / dimEntries.length;
  const minEntry = dimEntries.reduce((a, b) => (b[1] < a[1] ? b : a));
  const hookScore = firstHook ? clamp(0.6 * mean + 0.4 * minEntry[1]) : 0;
  const hookVerdict = !firstHook ? 'NASKAH KOSONG' : (hookScore >= 75 ? 'KUAT' : (hookScore >= 55 ? 'CUKUP' : 'PERLU REVISI'));
  const hookTips = {
    SPECIFICITY: 'Tambahkan angka, Rp/persen, tanggal, atau instansi/lokasi nyata.',
    ADDRESS: "Libatkan penonton langsung ('kamu', 'kalian', 'pekerja', 'bayangkan', 'jangan sampai').",
    STAKES: 'Perjelas dampak ke dompet, waktu, kesehatan, atau keamanan.',
    CURIOSITY: "Tambahkan kontras ('tapi/padahal/justru') atau pertanyaan ('?').",
    BREVITY: 'Padatkan kalimat pembuka ke 10–26 kata agar cepat menyentak.',
  };

  return {
    packagingScore,
    packagingVerdict,
    mobilePreview,
    titleLen,
    thumbWordCount,
    duplicateWords,
    hashtagCount,
    seoFirstTwoLinesOk,
    issues,
    firstHook,
    hookScore,
    hookVerdict,
    hookWeakest: minEntry[0],
    hookTip: hookTips[minEntry[0]] || '',
  };
}
