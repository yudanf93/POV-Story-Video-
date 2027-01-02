# 04 - Aturan Editing Video & Audio (16:9 & Shorts 9:16)

## Spesifikasi Output
- **Video Panjang (`00N`, Landscape 16:9):** `1920x1080`, `30fps`, codec H.264 (`.mp4`), audio AAC.
- **YouTube Shorts (`S00N`, Vertikal 9:16):** `1080x1920`, `30fps`, codec H.264 (`.mp4`), audio AAC.
- **Aturan Render:** selalu **manual oleh pengguna** (`npm run render:...`) kecuali diminta secara eksplisit.

## Keseimbangan Audio & Pilihan BGM Sesuai Mood
- **Voiceover**: jernih di depan (`volume: 1.0`). Wajib dinormalisasi ke standar loudness YouTube **`-14 LUFS` (`-1.0 dBTP`)** memakai `python scripts/boost-voiceover.py --code <KODE>` (menggunakan `ffmpeg.exe` bawaan Remotion, *two-pass* `loudnorm`, tanpa *clipping* dan tanpa mengubah durasi) agar suara ElevenLabs yang pelan tetap lantang di atas BGM/SFX.
- **Musik Latar (BGM)**: pelan sebagai suasana (`volume: 0.10–0.14`), *fade-in* di awal & *fade-out* di akhir. Pilih sesuai mood topik di `public/audio/bgm/`:
  - `soft-ambient.wav` — edukasi santai, sains, kesehatan, penjelasan umum.
  - `upbeat-promo.wav` — promo, diskon, kuliner, liburan, perayaan tahun baru.
  - `tense-alert.wav` — peringatan, utang/paylater, inflasi, kenaikan biaya, kebijakan tegas (mis. Zero ODOL).
- **SFX**: aksen halus saat kartu angka/grafik muncul atau pergantian babak (`volume: 0.25–0.55`). Jangan memutar `whoosh` di setiap *shot* video panjang.

## Subtitle & Grafis
- **Video Panjang:** maksimal 2 baris subtitle per tampilan, font sans-serif tebal dengan *text-shadow* dan latar semi-transparan tipis.
- **Shorts:** 1-kata-per-tampil ALL-CAPS tanpa kotak latar (`WordPopSubtitle`, `bottom: 390px`), warna kuning untuk kata kunci & angka.
- **Integritas Angka (Wajib):** tanda koma/titik desimal & ribuan di tengah angka (`7,1`, `24,9`, `32,13`, `5.000`) **tidak boleh terhapus** di tampilan subtitle.
- **Anti-Timeout Subtitle (`calculateMetadata`):** setiap `<Composition>` baru di `src/Root.tsx` **wajib** memakai `calculateMetadata={loadShortMetadata}` (Shorts) atau `calculateMetadata={loadStoryMetadata}` (16:9) untuk mem-preload `subtitles.srt` ke prop `srtText`. Jangan pernah memanggil `delayRender()` di dalam `useState()` (rawan bocor saat React 19 *suspend* `<Audio>`).
- `financeCard` / `trend-chart` muncul dengan animasi *spring* lalu diam agar mudah dibaca (jangan terlalu banyak elemen berkedip bersamaan).
