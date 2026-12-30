# 01 - Aturan Script Konten (Struktur 5 Bagian Mas Budi)

## Identitas & Gaya Bahasa
- **Host / Narator**: **Mas Budi** (referensi visual: `public/characters/main-host/character-sheet.md`; profil suara, kata terlarang & batas klaim anti-hoaks: [08-profil-suara-mas-budi.md](./08-profil-suara-mas-budi.md)).
- **Sapaan Audiens**: **Sobat YouTube** / **kalian**.
- **Bahasa**: Bahasa Indonesia lisan, hangat, edukatif, sesuai **KBBI**, tidak menggurui dan tidak menakut-nakuti (hindari jargon kaku tanpa penjelasan/analogi sederhana).
- **Target Durasi**: Default YouTube Landscape 16:9 adalah **5–7 menit (~700–950 kata, kecepatan narasi ~130–145 kata/menit)**, atau **2–4 menit (~300–550 kata)** jika user meminta versi ringkas.

## Struktur Wajib 5 Bagian
Gunakan heading markdown `## [...]` agar otomatis diabaikan oleh skrip TTS (`generate-tts.py` / `script-clean.txt`) saat dibaca narator.

### 1. `## [1. HOOK – Fenomena]`
- Langsung masuk ke fenomena, fakta unik, atau kontras paradoks (**tanpa salam terlebih dahulu**).
- Gunakan pendekatan *curiosity gap* dari [06-aturan-riset-topik-curiosity-gap.md](./06-aturan-riset-topik-curiosity-gap.md).
- Tutup bagian ini dengan **2–3 pertanyaan pemicu rasa ingin tahu** (*"Mengapa...?"*, *"Dari mana...?"*, *"Bagaimana...?"*).

### 2. `## [2. OPENING]`
- Salam pembuka: `"Assalamualaikum warahmatullahi wabarakatuh."`
- Sapaan baku: `"Halo, Sobat YouTube! Kembali lagi bersama Mas Budi."`
- Pengantar singkat 1–2 kalimat mengenai topik/fenomena/lokasi yang akan dibahas.

### 3. `## [3. ISI – Penjelasan Fenomena]`
- Uraikan jawaban secara bertahap dan berlapis (**3–5 poin/lapis sederhana**) yang faktual, logis, dan mudah dipahami masyarakat umum.
- Sertakan angka, skala, contoh sehari-hari, atau perbandingan nyata agar mudah dipetakan ke `financeCard`, `comparisonChart`, atau `callout`.
- Sertakan **nuansa seimbang / batasan nyata** (*"Namun, bukan berarti..."*) agar edukatif, objektif, dan tidak berlebihan.

### 4. `## [4. KESIMPULAN]`
- Rangkum keterkaitan poin-poin utama beserta pesan keseimbangan atau langkah praktis.
- Ajak penonton berpikir lewat pertanyaan interaksi: `"Bagaimana menurut kalian? Menarik, bukan, ...?"`
- Tutup dengan CTA baku: `"Tuliskan pendapat kalian di kolom komentar. Jangan lupa like, subscribe, dan aktifkan lonceng notifikasi agar tidak ketinggalan cerita menarik lainnya tentang ..."`

### 5. `## [5. CLOSING]`
- Penutup baku: `"Sampai jumpa di pembahasan menarik berikutnya bersama Mas Budi."`
- Pesan hangat: `"Tetap semangat, tetap sehat, dan terus belajar ..."`
- Salam penutup: `"Wassalamualaikum warahmatullahi wabarakatuh."`

## Penanda untuk Pipeline
- Tandai setiap bagian utama dengan `## [1. HOOK – Fenomena]`, `## [2. OPENING]`, `## [3. ISI – Penjelasan Fenomena]`, `## [4. KESIMPULAN]`, dan `## [5. CLOSING]` agar mudah dipetakan ke `storyboard.json` dan `chapter` di Remotion.
- Catat fakta/angka penting beserta **sumber resminya** untuk dijadikan `financeCard`, `comparisonChart`, `callout`, label `source`, dan ringkasan 3 poin pada `EndCard`.
- Pastikan ejaan naskah bersih sesuai KBBI (karena `script-clean.txt` menjadi rujukan `scripts/align-srt-kbbi.py`).
- **Gerbang Wajib Pra-Rekam:** uji kekuatan kalimat pembuka (`## [1. HOOK – Fenomena]`) dengan `python scripts/hookscore.py --code <KODE>` sebelum `script-clean.txt` diserahkan ke Mas Budi untuk direkam di ElevenLabs. Wajib mencapai **≥75/100 (`KUAT`)** — bila `<75`, revisi bagian hook lalu uji ulang sampai lolos. Sertakan pula uji `python scripts/title-lint.py --code <KODE>` (wajib **≥80/100 `SIAP UPLOAD`**, target `100/100`).

## Panduan Ejaan Ramah ElevenLabs (`script-clean.txt`)
- Tulis **`5.000 rupiah`** (bukan `Rp5.000`), **`persen`** (bukan `%`), dan **`juta` / `triliun`** secara utuh agar pelafalan ElevenLabs natural.
- Tambahkan tanda koma sebelum nama brand di akhir (`subscribe, Info Mas Budi!`) agar tidak terdengar menyambung terburu-buru.
- Kartu visual di Remotion tetap memakai format ringkas & *punchy* (`Rp5.000`, `24,9%`, `Rp2,8 T`).
- Lampirkan catatan sumber singkat di bagian bawah `script.md` (tidak dimasukkan ke `script-clean.txt`).
