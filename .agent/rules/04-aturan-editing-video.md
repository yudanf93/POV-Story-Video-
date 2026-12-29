# 04 - Aturan Editing Video & Audio

## Spesifikasi Output
- **Resolusi**: `1920x1080` (16:9)
- **FPS**: `30` (optimal untuk storytelling & cepat dirender untuk durasi 5–15 menit)
- **Codec**: H.264 (`.mp4`), audio AAC.

## Keseimbangan Audio
- **Voiceover**: jernih di depan (`volume: 1.0`).
- **Musik Latar (BGM)**: pelan sebagai suasana (`volume: 0.12` – `0.18`), fade-in di awal & fade-out di akhir.
- **SFX**: aksen halus saat kartu angka muncul atau pergantian babak (`volume: 0.25` – `0.35`).

## Subtitle & Grafis
- Maksimal 2 baris subtitle per tampilan, font sans-serif tebal dengan *text-shadow* dan latar belakang semi-transparan tipis.
- `financeCard` muncul sebentar dengan animasi *spring* lalu diam agar mudah dibaca (jangan terlalu banyak elemen berkedip).
