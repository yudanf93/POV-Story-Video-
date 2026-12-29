# 002 - Kenapa Badan Cepat Lelah? Mengenal Ultra-Processed Food (UPF)

Episode edukasi kesehatan berbasis *storytelling* sehari-hari menggunakan karakter utama [`main-host`](../../../public/characters/main-host/character-sheet.md).

## Checklist Produksi
- [x] `input/script.md` — Naskah lengkap 6 babak (ramah, tidak menggurui, tidak menakut-nakuti).
- [x] `project/storyboard.json` — 16 *scene* lengkap dengan *camera motion*, `imagePrompt` 16:9 (mengacu ke *character sheet*), dan kartu/grafik data.
- [ ] Generate voiceover + SRT gratis via Edge TTS:
  ```powershell
  pip install edge-tts
  python scripts/generate-tts.py --input results/002_2026-12-28_bahaya-upf/input/script.md --output public/episodes/002_2026-12-28_bahaya-upf/voiceover.mp3 --srt public/episodes/002_2026-12-28_bahaya-upf/subtitles.srt
  ```
- [ ] Generate 16 ilustrasi AI (`scene-01.png` s/d `scene-16.png`) menggunakan `public/characters/main-host/Professional Character Turnaround Sheet (1).png` sebagai gambar referensi dan simpan di `public/episodes/002_2026-12-28_bahaya-upf/images/`.
- [ ] Sesuaikan `durationSec` tiap scene dengan durasi suara asli di `voiceover.mp3`, lalu sambungkan ke `src/Root.tsx` / `StoryVideo`.
- [ ] Preview (`npm run studio`) dan render (`npm run render -- 002_2026-12-28_bahaya-upf`).

## Ringkasan Pesan Kunci
- Menjelaskan apa itu UPF dengan contoh sehari-hari.
- Memaparkan dampak jangka pendek (energi naik-turun, cepat lapar, ngantuk, begah) & peningkatan risiko jangka panjang (obesitas, diabetes tipe 2, hipertensi, penyakit jantung, gangguan pencernaan).
- Menekankan bahwa makan bergizi **bukan tombol hapus** risiko UPF berlebihan — pengaturan **porsi, frekuensi, dan keseimbangan** tetap utama.
