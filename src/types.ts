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

export interface StoryScene {
  id: string;
  durationSec: number;
  /** Path relatif di dalam folder public/, misal: episodes/001_contoh/images/scene-01.png */
  image?: string;
  /** Path relatif di dalam folder public/ untuk klip video MP4/WebM */
  video?: string;
  /** Deskripsi visual untuk prompt generator gambar AI (16:9 sinematik) */
  imagePrompt?: string;
  camera?: CameraMotion;
  framing?: SceneFraming;
  chapter?: string;
  narration: string;
  financeCard?: FinanceCardData;
  comparisonChart?: ComparisonChartData;
  /** Warna nuansa fallback jika file gambar belum tersedia */
  fallbackGradient?: [string, string];
}

export type CaptionStyle = 'highlight' | 'classic';

export interface EpisodeData {
  id: string;
  title: string;
  subtitle?: string;
  fps: number;
  width: number;
  height: number;
  /** Path relatif di dalam public/, opsional jika audio belum digenerate */
  voiceover?: string;
  /** Path relatif di dalam public/ untuk file .srt hasil Edge TTS */
  srt?: string;
  /** Gaya animasi subtitle: 'highlight' (sorot kata aktif) atau 'classic' */
  captionStyle?: CaptionStyle;
  bgm?: string;
  bgmVolume?: number;
  scenes: StoryScene[];
}
