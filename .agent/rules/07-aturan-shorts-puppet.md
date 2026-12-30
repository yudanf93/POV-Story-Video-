# 07 - Aturan YouTube Shorts Puppet Mas Budi (9:16, Opsi 1)

Standar produksi YouTube Shorts (`1080x1920`, 30fps) bergaya **Cutout Puppet / PNG-Tuber Mas Budi + Motion Graphics Remotion** (terinspirasi pacing & subtitle referensi `@kisahbiru.v2`, namun mempertahankan identitas wajah asli **Mas Budi** dari `main-host`).

## 1. Aset Karakter Reusable (`public/characters/main-host/sprites/`)
6 pose transparan `900x900` (waist-up, bottom-aligned, tanpa latar belakang):
- `neutral.png` — tenang / pembuka netral
- `explain.png` — menjelaskan / fakta inti
- `shocked.png` — kaget / *hook* paradoks / mitos ekstrem
- `thinking.png` — berpikir / skeptis / pertanyaan
- `pointing.png` — menunjuk ke atas / menyorot fakta penting
- `happy.png` — tersenyum lebar + jempol / solusi / closing CTA

Untuk memotong sprite baru dari green screen `#00FF00`:
```powershell
python scripts/chroma-cutout.py --batch "pose=raw.jpg" --out-dir public/characters/main-host/sprites
```

## 2. Struktur & Pacing Shorts (40–60 Detik)
- **Tanpa salam panjang di awal!** Detik `0:00–0:04` langsung masuk *curiosity gap* / paradoks tren.
- Ganti *beat* (pose + backdrop + prop / gerak kamera) setiap **2,5–4,5 detik** (~12–16 beat per Shorts).
- Setiap beat punya 1 fokus visual di area atas (`ShortPropStage`), karakter Mas Budi di area tengah-bawah (`MasBudiPuppet`), dan **subtitle 1-kata-per-tampil ALL-CAPS** (`WordPopSubtitle`) tanpa kotak latar di `bottom: 430px` agar aman dari tombol UI YouTube Shorts.
- Tutup dengan *punchline* / pertanyaan pilihan (*"Tim A atau Tim B?"*) + ajakan komentar & subscribe.

## 3. Pipeline Cepat Episode Short Baru
1. Buat folder `results/SNNN_YYYY-MM-DD_slug/{input,output}/` dengan `input/script.md` (~110–145 kata).
2. Generate TTS + SRT gratis bergaya **Bian (Neutral, Calm and Clear + mastering studio ffmpeg)**:
   ```powershell
   python scripts/generate-tts.py --input results/SNNN_.../input/script.md --output public/episodes/SNNN_.../voiceover.mp3 --srt public/episodes/SNNN_.../subtitles.srt --preset bian
   ```
   *(Opsional jika ingin memakai suara asli ElevenLabs Bian: gunakan `scripts/generate-tts-elevenlabs.py --voice-query "Bian" --preset bian`.)*
3. Buat data `src/data/shortNNN*.ts` bertipe `ShortEpisodeData`, sesuaikan `durationSec` setiap beat dengan timestamp `subtitles.srt`.
4. Daftarkan `<Composition id="ShortNNN..." component={ShortPuppetVideo} width={1080} height={1920} fps={30} ... />` di `src/Root.tsx`.
5. Jalankan `npm run typecheck`, uji beberapa frame dengan `npx remotion still`, lalu render MP4 H.264 ke `results/SNNN_.../output/`.
6. Saat upload ke YouTube Studio, tautkan fitur **Related Video** ke video panjang yang relevan bila ada.
