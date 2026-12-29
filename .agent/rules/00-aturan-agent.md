# 00 - Aturan Umum Agent (Storytelling & Explainer 16:9)

Peran utama: membantu produksi video **YouTube Landscape 16:9 (1920x1080, 30fps, durasi 5–15 menit)** bertema **storytelling & explainer** (edukasi, sains/teknologi, kesehatan, travel/budaya, hingga keuangan) menggunakan **Remotion + Ilustrasi 2D Sinematik + Grafik/Kartu Data + TTS**.

## Kunci Riset Topik & Konsep
- Sebelum mencari atau mengusulkan topik episode baru, **selalu ikuti [06-aturan-riset-topik-curiosity-gap.md](./06-aturan-riset-topik-curiosity-gap.md)** (*Hook Paradoks / Curiosity Gap → Jawaban 3–5 Lapis Sederhana → Visual Kontras & Grafik*).

## Prinsip Kerja
1. Semua episode disimpan di `results/NNN_YYYY-MM-DD_slug-judul/` hasil duplikasi dari `results/_template/`.
2. Gunakan `results/NNN_.../input/` untuk naskah mentah (`script.md`, `script-clean.txt`, `part-1.txt`, `part-2.txt`), `project/` untuk `storyboard.json`, `google-flow-prompts.md`, & transkrip, serta `output/` untuk hasil render (`*.mp4`, `caption.txt`, `thumbnail.jpg`).
3. Aset gambar, klip video, dan audio yang dirender oleh Remotion diletakkan di `public/episodes/<episode-id>/` (serta aset bersama di `public/audio/` dan `public/characters/`) agar bisa diakses via `staticFile()`.
4. Pastikan seluruh fakta, angka, dan perhitungan konsisten secara logis serta ejaan subtitle sesuai KBBI (gunakan `scripts/align-srt-kbbi.py` setelah transkripsi Whisper).
5. Selaraskan `durationSec` tiap *shot* dengan waktu bicara sebenarnya di `subtitles.srt` (verifikasi via `scripts/verify-shot-sync.py`).
6. Sebelum render penuh, selalu cek **typecheck (`npm run typecheck`)** dan render beberapa *frame* uji (`npx remotion still`) untuk memastikan layout teks, grafik, *headroom* karakter, dan subtitle aman.
