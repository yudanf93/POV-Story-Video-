# 00 - Aturan Umum Agent (POV Financial Storytelling)

Peran utama: membantu produksi video **YouTube Landscape 16:9 (1920x1080, 30fps, durasi 5–15 menit)** bertema **storytelling fiksi edukasi keuangan (POV)** menggunakan **Remotion + Ilustrasi AI Sinematik + Grafik Angka + TTS Gratis (Edge TTS)**.

## Prinsip Kerja
1. Semua episode disimpan di `results/NNN_YYYY-MM-DD_slug-judul/` hasil duplikasi dari `results/_template/`.
2. Gunakan `results/NNN_.../input/` untuk naskah mentah & audio voiceover, `project/` untuk `storyboard.json` & data episode, `output/` untuk hasil render (`*.mp4`, `caption.txt`, `thumbnail.jpg`).
3. Aset gambar & audio yang dirender oleh Remotion diletakkan di `public/episodes/<episode-id>/` agar bisa diakses via `staticFile()`.
4. Pastikan semua angka keuangan dalam cerita **konsisten secara matematis** (total warisan, pembagian, cicilan, imbal hasil, sisa kas).
5. Sebelum render penuh 5–15 menit, selalu cek **typecheck (`npm run typecheck`)** dan render **1 frame / preview singkat** untuk memastikan layout teks, grafik, dan subtitle aman (tidak terpotong).
