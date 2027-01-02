# 07 - Aturan YouTube Shorts Puppet Mas Budi (9:16, Opsi 1)

Standar produksi YouTube Shorts (`1080x1920`, 30fps) bergaya **Cutout Puppet / PNG-Tuber Mas Budi + Motion Graphics Remotion** (terinspirasi pacing & subtitle referensi `@kisahbiru.v2`, namun mempertahankan identitas wajah asli **Mas Budi** dari `main-host`).

## 1. Aset Karakter Reusable (`public/characters/main-host/sprites/`)
8 pose transparan `900x900` (waist-up, bottom-aligned, tanpa latar belakang):
- `neutral.png` — tenang / pembuka netral
- `explain.png` — menjelaskan / fakta inti
- `shocked.png` — kaget / *hook* paradoks / mitos ekstrem
- `thinking.png` — berpikir / skeptis / pertanyaan
- `pointing.png` — menunjuk ke atas / menyorot fakta penting
- `happy.png` — tersenyum lebar + jempol / solusi / closing CTA
- `angry.png` — marah / tegas / protes / kritik keras (pelanggaran, ketimpangan, kecurangan)
- `annoyed.png` — kesal / jengkel / geram halus / mengeluh (macet, biaya naik, promo habis)

Untuk memotong sprite baru dari green screen `#00FF00`:
```powershell
python scripts/chroma-cutout.py --batch "pose=raw.jpg" --out-dir public/characters/main-host/sprites
```

## 2. Struktur, Durasi & Safe-Zone UI Shorts (9:16)
- **Target Durasi & Jumlah Kata (Kalibrasi ElevenLabs):**
  - *Ketat < 60 detik (disarankan untuk retensi maksimal / lintas Reels & TikTok):* **~85–105 kata** (~9–11 beat).
  - *Padat data 60–75 detik (aman di YouTube Shorts):* **~110–135 kata** (~11–14 beat). *(Catatan: pengucapan angka/persen di ElevenLabs memakan ~1,5–2 detik per frasa.)*
- **Tanpa salam panjang di awal!** Detik `0:00–0:04` langsung masuk *curiosity gap* / paradoks tren. **Wajib** lolos `python scripts/hookscore.py --code SNNN` (**≥75/100 `KUAT`**) sebelum diserahkan untuk direkam di ElevenLabs.
- **Hook Visual `beat-01` ≠ Ucapan Lisan:** teks layar `beat-01` (`headline` / `leftLabel`) **wajib** memakai kata berbeda yang melengkapi ucapan (angka/kontras/pancingan visual) agar penonton *autoplay mute* tetap berhenti *scroll*.
- Ganti *beat* (pose + backdrop + prop / gerak kamera) setiap **3–6 detik**.
- **Safe-Zone UI YouTube Shorts (`1080x1920`):**
  - Atas `0–120px`: area status bar & pencarian.
  - Kanan `140px`: area tombol Like / Comment / Share / Remix.
  - Bawah `0–320px`: area nama channel, judul & audio bar.
  - `WordPopSubtitle` diletakkan di **`bottom: 295px`** (di area dada kaos hitam Mas Budi, tidak menutupi dagu/mulut — 1-kata-per-tampil ALL-CAPS tanpa kotak latar, **desimal/ribuan angka seperti `7,1` / `24,9` / `5.000` wajib tetap utuh**).
  - `MasBudiPuppet` berukuran default **`760×760`** (`bottom: -16`), dengan skala otomatis **`0.88`** pada prop `news-clip` dan **`0.80`** pada prop `product-compare`.
- Tutup dengan *punchline* / pertanyaan pilihan (*"Tim A atau Tim B?"*) + ajakan komentar & subscribe.
- **Adaptasi dari Video Panjang (`00N` → `S00N`):** patuhi [08-profil-suara-mas-budi.md](./08-profil-suara-mas-budi.md) — tulis **kalimat pembuka baru yang berdiri sendiri**, buat teks layar 2 detik pertama **berbeda** dari ucapan lisan, dan tutup dengan *loop* / pertanyaan pilihan yang menyambung ke *hook*.

## 3. Aturan Visual Otomatis & Ikon Tematik (Wajib untuk Shorts Berikutnya)
1. **Animasi Grafik Naik / Turun (`trend-chart` & Auto-Deteksi Kata Kunci):**
   - Setiap kali narasi sebuah beat membahas **biaya, harga, tarif, ongkos, gaji, UMP, inflasi, tagihan, pajak, BBM, listrik, kos, atau makan** yang **naik** atau **turun**, **wajib** tampilkan animasi grafik naik/turun.
   - Gunakan `prop: 'trend-chart'` (dengan `trend: 'up' | 'down'` dan `trendColor: 'green' | 'red'`) untuk fokus penuh pada grafik batang + garis progresif, atau biarkan `ShortPropStage` menampilkan `MiniTrendPill` otomatis melalui `detectBeatTrend(beat.narration)` di `src/utils/shortVisualRules.ts` (set `trend: 'none'` hanya jika ingin mematikan badge pada kartu tertentu seperti `check-badge`).
   - **Konvensi warna:**
     - `green` (positif): pendapatan/gaji/UMP **naik**, atau biaya/harga/tarif **turun**.
     - `red` (peringatan): biaya/harga/tarif/makan/kos **naik**, atau pendapatan **turun**.
2. **Ikon 2D Vektor Transportasi Jakarta (`transportIcons`):**
   - Setiap beat yang menyebut **Transjakarta / TJ**, **MRT**, atau **LRT** wajib menyertakan `transportIcons: ['tj' | 'mrt' | 'lrt']` (menggunakan `TransportIconRow` di `src/components/shorts/TransportIcons.tsx`).
   - Saat menyebut lebih dari satu moda (integrasi antarmoda), tampilkan berurutan dengan konektor panah integrasi (`TJ → MRT → LRT`).
3. **Ikon / Animasi Barang, Benda & Kendaraan (`objectIcons` & Auto-Deteksi Kata Kunci):**
   - Setiap beat yang menyebut **barang, benda, atau kendaraan** (truk, kereta, pesawat, kapal, mobil/tol, kamera ETLE, sembako, uang, paylater/kartu, tiket/konser, hotel/kos, belanja/mal, makanan/kuliner, diskon/promo, gempa/seismograf, laut/gelombang, info HP/ponsel, kartu STNK/KTP, motor, BBM Pertamina PNG, listrik PLN PNG, kalender, sosis/UPF, sampah/TPS — **24 ikon** tersedia di `ObjectIcons.tsx`, termasuk logo resmi PNG di `public/logos/pertamina.png` & `public/logos/pln.png`) **wajib** menampilkan ikon 2D vektor beranimasi dari `src/components/shorts/ObjectIcons.tsx` (melalui `objectIcons` eksplisit atau auto-deteksi `detectObjectIcons` di `src/utils/shortVisualRules.ts`; set `objectIcons: []` hanya bila ingin mematikan pada beat tertentu).
   - **Standar ukuran minimum terbaca di HP (`9:16`):** `ObjectIcons` minimal `sm 280×200` (`md 410×295`, `lg 620×430`) — jangan pernah membuat ikon baru di bawah `280px`.
   - **Wajib ekspansi:** jika naskah episode baru menyebut barang, benda, atau kendaraan utama yang belum tersedia di `ShortObjectIcon`, agent wajib menambahkan ikon 2D beranimasi baru ke `src/types.ts`, `src/components/shorts/ObjectIcons.tsx`, dan `src/utils/shortVisualRules.ts`.
4. **Aturan Layout Vertikal 9:16 (Atas–Bawah / Vertical-First):**
   - **`warning-badge` & `check-badge`:** simbol (`!` / `✓`) wajib ditempatkan **di atas** ikon (stack vertikal rata tengah, `!` `260×244`/`210×198`, `✓` `240×240`/`200×200`), **bukan** sejajar kiri–kanan.
   - **`vs-card`:** kartu perbandingan wajib **Atas – `VS` – Bawah** (full-width `maxWidth: 920`) agar angka & label terbaca besar di layar HP.
   - **`product-compare`:** **foto brand/produk di atas** (`height: 255px`), **foto label komposisi full-width di bawah** (`height: 405px`), diikuti strip stabilo kuning dan baris sejajar `ikon (md) + Sumber:` di bawah kartu.
   - **`news-clip`:** bukti kliping/label full-width di atas + baris sejajar `ikon (md) + Sumber:` di bawah kartu.
   - **`galleryImages`:** galeri 2–3 foto asli berlabel boleh disusun sejajar horizontal sebagai katalog di bawah centang hijau `check-badge`.
5. **Animasi Khusus Diskon & Kuliner:**
   - Kata kunci **`diskon` / `promo` / `potongan` / `sale` / `cashback`**: wajib tampilkan **animasi diskon** (`prop: 'discount-burst'` untuk beat utama promo/sale, atau ikon animasi `discount` dari `ObjectIcons.tsx` yang otomatis terdeteksi).
   - Kata kunci **`kuliner` / `makan` / `restoran` / `jajan` / menu F&B**: wajib tampilkan **animasi kuliner** (`prop: 'culinary-feast'` untuk beat utama promo makan/kuliner, atau ikon animasi `food` dari `ObjectIcons.tsx` yang otomatis terdeteksi).
6. **Label Sumber Resmi (`source`) & BGM Sesuai Mood:**
   - Setiap beat yang menampilkan data/statistik/kebijakan resmi **wajib** menyertakan `source: 'Sumber: ...'` (mis. `'Sumber: OJK'`, `'Sumber: Kemenhub, BPS & BI'`, `'Sumber: BMKG'`) dengan ukuran minimum **`fontSize: 28px`** (`padding: '9px 26px'`) agar terbaca jelas di HP.
   - Pilih BGM sesuai mood topik (`public/audio/bgm/`):
     - `soft-ambient.wav` — fakta sains / edukasi santai.
     - `upbeat-promo.wav` — diskon, promo, kuliner, wisata, perayaan.
     - `tense-alert.wav` — utang, paylater, inflasi, kenaikan biaya, kebijakan tegas.

## 4. Pipeline Cepat Episode Short Baru (Manual ElevenLabs & Manual Render)

### Tahap 1 — Persiapan (Agent)
1. Buat folder `results/SNNN_YYYY-MM-DD_slug/{input,output}/` berisi:
   - `input/script.md` (dilengkapi catatan sumber singkat di bawah naskah)
   - `input/script-clean.txt` (ejaan ramah ElevenLabs: `5.000 rupiah`, `persen`, jeda koma sebelum `Info Mas Budi`)
   - `output/<slug>-shorts_deskripsi.txt` (judul **≤65 karakter**, ringkasan fakta, 10–14 hashtag relevan maks. 15 sesuai batas *over-tagging* YouTube, *pinned comment*, *tags*, tanpa blok `⏱️ Timestamp:`)
2. Buat folder audio kosong `public/episodes/SNNN_YYYY-MM-DD_slug/` agar siap diisi `voiceover.mp3`.
3. Buat data awal `src/data/shortNNN*.ts` bertipe `ShortEpisodeData` (estimasi `durationSec` sementara, terapkan ikon `transportIcons`, `objectIcons`, animasi diskon/kuliner, grafik naik/turun, label `source`, serta BGM sesuai mood).
4. Daftarkan `<Composition id="ShortNNN..." component={ShortPuppetVideo} width={1080} height={1920} fps={30} calculateMetadata={loadShortMetadata} ... />` di `src/Root.tsx`.
5. Tambahkan script `"render:sNNN"` di `package.json`, tambahkan preset `SNNN` di `scripts/lib/yt-metadata.mjs`, lalu generate `output/yt-metadata.json`.
6. **Gerbang QC Wajib sebelum serahkan naskah:** jalankan `npm run typecheck`, `python scripts/hookscore.py --code SNNN` (wajib **≥75/100 `KUAT`** — bila `<75`, revisi `beat-01` & uji ulang sebelum Mas Budi rekam ElevenLabs), dan `python scripts/title-lint.py --code SNNN` (wajib **≥80/100 `SIAP UPLOAD`**, target `100/100`).
7. **JANGAN** membuat voiceover otomatis (`generate-tts.py` / Edge TTS) dan **JANGAN** langsung menjalankan render MP4 — pengguna akan mengisi `voiceover.mp3` secara manual via ElevenLabs dan menjalankan render sendiri.

### Tahap 2 — Trigger Otomatis `"voiceover.mp3 done"`
Begitu pengguna menaruh `public/episodes/SNNN_.../voiceover.mp3` dan bilang **`"voiceover.mp3 done"`**, agent otomatis:
1. Jalankan 1 perintah auto-sync terpadu:
   ```powershell
   python scripts/sync-short-voiceover.py --code SNNN
   ```
   *(Otomatis normalisasi loudness ElevenLabs ke `-14 LUFS` via `boost-voiceover.py` → transkripsi Whisper offline → align KBBI → hapus `subtitles-raw.srt` → hitung ulang `durationSec` tiap beat → uncomment `voiceover`/`srt` di `src/data/shortNNN*.ts`.)*
2. Jalankan `python scripts/check-deadair.py --code SNNN` (opsional/audit baca-saja untuk cek jeda mati, filler, & kata berulang) dan `npm run typecheck`, lalu beri tahu pengguna bahwa Shorts siap dirender manual dengan `npm run render:sNNN`.
3. Saat upload ke YouTube Studio, tautkan fitur **Related Video** ke video panjang yang relevan bila ada.
