# 03 - Aturan Visual Sinematik (Ilustrasi AI 16:9)

## Konsistensi Visual & Gaya Utama
- Selalu gunakan rasio **16:9** (`1920x1080` atau minimal `1280x720`).
- **Gaya gambar utama (style anchor)**: selaraskan seluruh *scene* dan *background* dengan karakter utama di [`public/characters/main-host/Professional Character Turnaround Sheet (1).png`](../../public/characters/main-host/Professional%20Character%20Turnaround%20Sheet%20(1).png) dan detailnya di [`character-sheet.md`](../../public/characters/main-host/character-sheet.md):
  - *clean 2D semi-realistic comic illustration style, crisp line art, cel shading, warm cinematic lighting, Indonesian setting, moody shadow contrast*.
- Hindari mencampur foto realistis dengan karakter 2D *clean line-art* supaya visual tetap menyatu.

## Konsistensi Karakter Utama
- Gunakan **anchor prompt** dari `public/characters/main-host/character-sheet.md` pada setiap `imagePrompt` yang menampilkan karakter utama (usia 30 tahun, kulit `#B97A56`, rambut hitam pendek `#1E1E1E`, kaos `#2C2F33`, celana cargo `#1F2328`, sneakers `#E5E7EB`, jam tangan hitam opsional).
- Pada adegan malam/gelap, selalu tambahkan **`warm cinematic rim lighting`** (atau *subtle blue/amber rim light*) agar siluet pakaian hitam dan rambut tidak tenggelam di *background*.
- Jika karakter muncul dalam konteks cerita fiksi (mis. kerja bengkel/kantor), tetap kunci **wajah, rambut, dan postur**, lalu sesuaikan pakaian hanya bila benar-benar dibutuhkan.

## Komposisi untuk Remotion
- Sisakan ruang gelap/tenang di **bagian bawah (20% tinggi layar)** agar subtitle putih selalu mudah dibaca.
- Jika scene memakai `financeCard` atau `comparisonChart`, taruh fokus utama karakter/objek agak ke **kiri atau tengah** supaya kartu di sisi kanan tidak menutupi wajah tokoh.
- Tanpa teks acak di dalam gambar AI (`no text, no watermark, no subtitles in image`). Semua teks, angka, dan label dibuat lewat komponen Remotion agar tajam dan presisi.
