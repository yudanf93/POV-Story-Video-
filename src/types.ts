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
  /** Gaya animasi subtitle: 'highlight' (sorot kata aktif) atau 'classic' */
  captionStyle?: CaptionStyle;
  bgm?: string;
  bgmVolume?: number;
  /** Konfigurasi efek suara otomatis (opsional) */
  sfx?: SfxConfig;
  scenes: StoryScene[];
}
