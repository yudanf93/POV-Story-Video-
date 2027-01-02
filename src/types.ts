export type CameraMotion = 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';

export type SceneFraming = 'wide' | 'closeup' | 'left' | 'right';

export type AccentColor = 'gold' | 'emerald' | 'crimson' | 'sky';

export interface FinanceCardData {
  label: string;
  value: string;
  detail?: string;
  accent?: AccentColor;
}

export interface ComparisonBarItem {
  name: string;
  valueLabel: string;
  percent: number;
  color: string;
}

export interface ComparisonChartData {
  title: string;
  items: ComparisonBarItem[];
}

export interface CalloutData {
  text: string;
  accent?: AccentColor;
}

export type SceneTransition = 'fade' | 'slide' | 'zoom' | 'wipe';

export interface EndCardData {
  title: string;
  points: string[];
  footer?: string;
}

export interface StoryScene {
  id: string;
  durationSec: number;
  /**
   * Frasa awal kalimat (dari naskah) yang menandai kapan shot ini mulai diucapkan.
   * Dipakai scripts/sync-shots.py untuk menghitung ulang durationSec dari subtitles.srt.
   */
  anchor?: string;
  /** Path relatif di dalam folder public/, misal: episodes/001_contoh/images/scene-01.png */
  image?: string;
  /** Path relatif di dalam folder public/ untuk klip video MP4/WebM */
  video?: string;
  /** Deskripsi visual untuk prompt generator gambar AI (16:9 sinematik) */
  imagePrompt?: string;
  camera?: CameraMotion;
  framing?: SceneFraming;
  /** Gaya transisi masuk shot ini (default: otomatis bervariasi) */
  transition?: SceneTransition;
  chapter?: string;
  narration: string;
  callout?: CalloutData;
  financeCard?: FinanceCardData;
  comparisonChart?: ComparisonChartData;
  /** Kartu ringkasan penutup (tanpa narasi) */
  endCard?: EndCardData;
  /** Tampilkan bar animasi Like, Komen, Subscribe, Lonceng */
  subscribeCta?: boolean;
  /** Tampilkan animasi kembang api di langit atas */
  fireworks?: boolean;
  /** Warna nuansa fallback jika file gambar belum tersedia */
  fallbackGradient?: [string, string];
}

export type CaptionStyle = 'highlight' | 'classic';

export interface SfxConfig {
  /** Path relatif di dalam public/, diputar saat pergantian babak */
  whoosh?: string;
  /** Path relatif di dalam public/, diputar saat kartu/grafik muncul */
  pop?: string;
  /** Path relatif di dalam public/, diputar saat kartu solusi (emerald) muncul */
  chime?: string;
  /** Path relatif di dalam public/, diputar saat tombol CTA diklik */
  click?: string;
  /** Path relatif di dalam public/, diputar saat animasi kembang api */
  firework?: string;
  /** Volume dasar efek suara (default: 0.25) */
  volume?: number;
}

export interface EpisodeData {
  id: string;
  title: string;
  subtitle?: string;
  fps: number;
  width: number;
  height: number;
  /** Path relatif di dalam public/, opsional jika audio belum digenerate */
  voiceover?: string;
  /** Path relatif di dalam public/ untuk file .srt hasil Edge TTS / Whisper */
  srt?: string;
  /** Konten SRT yang sudah dipreload via calculateMetadata (mencegah delayRender leak) */
  srtText?: string;
  /** Gaya animasi subtitle: 'highlight' (sorot kata aktif) atau 'classic' */
  captionStyle?: CaptionStyle;
  bgm?: string;
  bgmVolume?: number;
  /** Konfigurasi efek suara otomatis (opsional) */
  sfx?: SfxConfig;
  scenes: StoryScene[];
}

/* =====================================================================
 * Shorts Opsi 1 — Cutout Puppet / PNG-Tuber Mas Budi (1080x1920, 9:16)
 * ===================================================================== */

export type MasBudiPose =
  | 'neutral'
  | 'explain'
  | 'shocked'
  | 'thinking'
  | 'pointing'
  | 'happy'
  | 'angry'
  | 'annoyed';

export type ShortBackdropTheme =
  | 'sky-day'
  | 'space-sun'
  | 'studio-blue'
  | 'alert-red'
  | 'night-moon'
  | 'nye-night'
  | 'highway-city'
  | 'warm-sunset';

export type ShortPropType =
  | 'sun-earth'
  | 'thermometer'
  | 'meteor'
  | 'venus-star'
  | 'warning-badge'
  | 'check-badge'
  | 'vs-card'
  | 'stat-big'
  | 'trend-chart'
  | 'discount-burst'
  | 'culinary-feast'
  | 'news-clip'
  | 'product-compare'
  | 'myth-bust'
  | 'fireworks-burst'
  | 'spot-card'
  | 'cta-card'
  | 'none';

export type ShortEffectType =
  | 'sparkles'
  | 'shock-lines'
  | 'heat-waves'
  | 'stars'
  | 'fireworks'
  | 'none';

export type ShortCameraMove =
  | 'punch-in'
  | 'zoom-in'
  | 'zoom-out'
  | 'shake'
  | 'pan-up'
  | 'static';

export type ShortSfxCue = 'whoosh' | 'pop' | 'chime' | 'click' | 'firework' | 'none';

export type ShortLandmarkIcon =
  | 'tugu-jogja'
  | 'malioboro'
  | 'merapi'
  | 'bundaran-hi'
  | 'monas'
  | 'ancol'
  | 'kota-tua';

export type ShortTransportIcon = 'tj' | 'mrt' | 'lrt';
export type ShortObjectIcon =
  | 'truck'
  | 'train'
  | 'plane'
  | 'ship'
  | 'car-toll'
  | 'etle-camera'
  | 'groceries'
  | 'money'
  | 'paylater'
  | 'ticket'
  | 'hotel'
  | 'shopping'
  | 'food'
  | 'discount'
  | 'seismic'
  | 'wave'
  | 'phone'
  | 'stnk-card'
  | 'motorcycle'
  | 'fuel'
  | 'electricity'
  | 'calendar'
  | 'sausage'
  | 'trash'
  | 'psel';
export type ShortTrendDirection = 'up' | 'down' | 'none';
export type ShortTrendColor = 'green' | 'red';

export interface ShortBeat {
  id: string;
  durationSec: number;
  narration: string;
  pose: MasBudiPose;
  characterPosition?: 'center' | 'left' | 'right';
  characterScale?: number;
  backdrop: ShortBackdropTheme;
  prop?: ShortPropType;
  headline?: string;
  sublabel?: string;
  /** Optional rank badge & zone tag for spot-card prop */
  spotNumber?: string;
  spotTag?: string;
  /** Optional 2D vector landmark icon for Jogja / Jakarta spots */
  landmark?: ShortLandmarkIcon;
  /** Ikon 2D vektor transportasi Jakarta (TJ / MRT / LRT) */
  transportIcons?: ShortTransportIcon[];
  /** Ikon 2D vektor barang, benda, atau kendaraan (isi [] untuk mematikan auto-deteksi) */
  objectIcons?: ShortObjectIcon[];
  /** Arah animasi grafik naik/turun ('none' untuk menonaktifkan auto-deteksi kata kunci) */
  trend?: ShortTrendDirection;
  /** Warna grafik: 'green' (positif: gaji naik/biaya turun) atau 'red' (peringatan: biaya naik) */
  trendColor?: ShortTrendColor;
  /** Optional extra data for vs-card / stat-big props */
  leftLabel?: string;
  leftValue?: string;
  leftUnit?: string;
  rightLabel?: string;
  rightValue?: string;
  rightUnit?: string;
  /** Label sumber resmi kecil di bawah kartu (mis. "Sumber: OJK") */
  source?: string;
  /** Path screenshot/kliping berita relatif di dalam public/ untuk prop 'news-clip' */
  clipImage?: string;
  /** Label header di atas kartu kliping berita (mis. "BUKTI BERITA · CNBC INDONESIA") */
  clipTag?: string;
  /** Kutipan inti berlatar stabilo kuning di bawah kliping berita */
  clipHighlight?: string;
  /** Path foto produk relatif di dalam public/ untuk prop 'product-compare' */
  productImage?: string;
  /** Badge tier (mis. "TIER S", "TIER A", "TIER B", "TIER C") */
  tierBadge?: string;
  /** Warna aksen badge tier */
  tierColor?: 'gold' | 'emerald' | 'sky' | 'orange' | 'crimson';
  /** Galeri 2–3 foto asli berlabel di dalam prop 'check-badge' (mis. sayur, buah, protein segar) */
  galleryImages?: Array<{src: string; label: string}>;
  effect?: ShortEffectType;
  camera?: ShortCameraMove;
  sfx?: ShortSfxCue;
}

export interface ShortEpisodeData {
  id: string;
  title: string;
  handle: string;
  fps: number;
  width: number;
  height: number;
  voiceover?: string;
  voiceoverVolume?: number;
  srt?: string;
  /** Konten SRT yang sudah dipreload via calculateMetadata (mencegah delayRender leak) */
  srtText?: string;
  bgm?: string;
  bgmVolume?: number;
  sfxVolume?: number;
  /** Extra uppercase keywords to tint yellow in word-pop captions */
  highlightWords?: string[];
  beats: ShortBeat[];
}

