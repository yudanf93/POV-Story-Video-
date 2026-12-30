# 00 - Aturan Umum Agent (Video Panjang 16:9 & Shorts 9:16)

Peran utama: membantu produksi video **YouTube Landscape 16:9 (`00N`, 1920x1080, 30fps)** dan **YouTube Shorts 9:16 (`S00N`, 1080x1920, 30fps)** bertema **storytelling & explainer** (fenomena alam, sains/teknologi, ekonomi, kebijakan, promo, kesehatan, hingga travel/budaya) dengan host **Mas Budi** (sapaan audiens: **Sobat YouTube** / **kalian**) menggunakan **Remotion + Ilustrasi 2D Sinematik / Puppet PNG-Tuber + Grafik/Kartu Data + ElevenLabs Manual**.

## Kunci Riset Topik & Struktur Narasi
- **Riset topik & konsep:** selalu ikuti [06-aturan-riset-topik-curiosity-gap.md](./06-aturan-riset-topik-curiosity-gap.md) (*Hook Paradoks / Curiosity Gap → Jawaban 3–5 Lapis Sederhana → Visual Kontras & Grafik*).
- **Struktur narasi wajib (5 bagian Mas Budi):** selalu ikuti [01-aturan-script-konten.md](./01-aturan-script-konten.md) (`1. HOOK – Fenomena` → `2. OPENING` → `3. ISI – Penjelasan Fenomena` → `4. KESIMPULAN` → `5. CLOSING`).
- **Format YouTube Shorts 9:16 (Cutout Puppet Mas Budi):** selalu ikuti [07-aturan-shorts-puppet.md](./07-aturan-shorts-puppet.md), termasuk aturan wajib **ikon transportasi TJ/MRT/LRT**, **ikon/animasi barang, benda, dan kendaraan**, **animasi khusus diskon & kuliner**, serta **animasi grafik naik/turun otomatis** saat narasi menyebut kenaikan/penurunan biaya, harga, tarif, atau gaji.

## Prinsip Kerja
1. Semua episode disimpan di `results/NNN_YYYY-MM-DD_slug-judul/` hasil duplikasi dari `results/_template/`.
2. Gunakan `results/NNN_.../input/` untuk naskah mentah (`script.md`, `script-clean.txt`, `part-1.txt`, `part-2.txt`), `project/` untuk `storyboard.json`, `google-flow-prompts.md`, & transkrip, serta `output/` untuk hasil render (`*.mp4`, `caption.txt`, `thumbnail.jpg`).
3. Aset gambar, klip video, dan audio yang dirender oleh Remotion diletakkan di `public/episodes/<episode-id>/` (serta aset bersama di `public/audio/` dan `public/characters/`) agar bisa diakses via `staticFile()`.
4. **Verifikasi fakta & label sumber resmi:** wajib riset sumber terpercaya (Kemenhub, OJK, BPS, BI, BMKG, Kemenpar, dll.) sebelum menulis angka/tanggal/kebijakan; dilarang mengarang data. Cantumkan ringkasan sumber di `script.md` dan tampilkan `source: 'Sumber: ...'` pada beat/kartu data utama. Pastikan ejaan subtitle sesuai KBBI dan **tanda desimal/ribuan angka (`7,1`, `24,9`, `5.000`) tetap utuh**.
5. Selaraskan `durationSec` tiap *shot*/*beat* dengan waktu bicara sebenarnya di `subtitles.srt` (video panjang via `scripts/verify-shot-sync.py`, Shorts via `scripts/sync-short-voiceover.py --code SNNN`).
6. Sebelum render manual, selalu cek **typecheck (`npm run typecheck`)** dan (bila perlu) render beberapa *frame* uji (`npx remotion still`) untuk memastikan layout teks, grafik, *headroom* karakter, *safe-zone*, dan subtitle angka aman.
7. **Voiceover manual via ElevenLabs:** agent **tidak boleh** membuat voiceover otomatis (`generate-tts.py` / Edge TTS) kecuali diminta secara eksplisit oleh pengguna. Pengguna akan menaruh file audio sendiri ke `public/episodes/<episode-id>/voiceover.mp3`.
8. **Render MP4 manual:** agent **tidak boleh** langsung menjalankan render MP4 (`remotion render` / `npm run render:...`) kecuali diminta secara eksplisit. Cukup siapkan naskah, data Remotion, script render di `package.json`, dan verifikasi `npm run typecheck` (serta *still preview* bila diperlukan).
9. **Trigger otomatis `"voiceover.mp3 done"`:** begitu pengguna mengabarkan `"voiceover.mp3 done"` (atau konfirmasi serupa bahwa file voiceover sudah diletakkan), agent otomatis menyelaraskan subtitle & durasi:
   - **Untuk Shorts (`S00N`):** cukup jalankan `python scripts/sync-short-voiceover.py --code SNNN` (otomatis transkripsi Whisper offline → align KBBI → hapus raw SRT → update `durationSec` & uncomment `voiceover`/`srt` di `src/data/*.ts`), lalu jalankan `npm run typecheck`.
   - **Untuk video panjang (`00N`):** jalankan `scripts/transcribe-srt.py --model base` (`HF_HUB_OFFLINE=1`) → `scripts/align-srt-kbbi.py` → perbarui `durationSec` tiap shot → `scripts/verify-shot-sync.py` → `npm run typecheck`.
   - Setelah sinkron, **jangan** auto-render MP4; laporkan perintah `npm run render:...` agar pengguna merender manual.
10. **Metadata Upload & Dashboard (`http://localhost:3001/`):** setiap episode baru (`00N` maupun `S00N`) wajib langsung dibuatkan deskripsi, *pinned comment*, *tags*, preset di `scripts/lib/yt-metadata.mjs`, dan file `output/yt-metadata.json` agar siap upload melalui dashboard.
