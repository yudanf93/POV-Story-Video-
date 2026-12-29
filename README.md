# POV Story Video (Remotion 16:9 + Edge TTS)

Proyek produksi video **YouTube Landscape (1920×1080, 30fps, 5–15 menit)** bertema *storytelling* fiksi edukasi keuangan dengan gaya **ilustrasi sinematik + gerak kamera (Ken Burns) + grafik angka + subtitle + TTS gratis (Edge TTS)**.

## Struktur Folder
- `.agent/rules/` — SOP terstruktur dari aturan agent, script POV, storyboard, visual sinematik, editing, hingga TTS gratis.
- `public/episodes/<id>/` — aset gambar (`images/`) & audio (`voiceover.mp3`, `bgm.mp3`) per episode.
- `results/_template/` — template standar untuk membuat episode baru.
- `results/001_contoh-pembuka/` — contoh episode siap dicoba.
- `scripts/` — skrip otomasi (`new-episode.mjs`, `generate-tts.py`, `render-episode.mjs`).
- `src/` — kode sumber Remotion (komponen visual, subtitle, kartu angka keuangan, timeline).

## Cara Pakai Cepat

### 1. Install Dependency
```powershell
npm install
pip install edge-tts
```

### 2. Buat Episode Baru
```powershell
npm run new-episode -- 002 judul-episode-baru
```

### 3. Generate Voiceover Gratis (Edge TTS) + Subtitle SRT
```powershell
python scripts/generate-tts.py `
  --input results/001_contoh-pembuka/input/script.md `
  --output public/episodes/001_contoh-pembuka/voiceover.mp3 `
  --srt results/001_contoh-pembuka/project/subtitles.srt
```

### 4. Preview di Remotion Studio
```powershell
npm run studio
```

### 5. Render ke MP4 (1920×1080, 30fps)
```powershell
npm run render:sample
```
Hasil akan tersimpan di `results/001_contoh-pembuka/output/`.
