export type Theme = 'dark' | 'light';

export type View =
  | 'home' | 'editor' | 'ai-caption' | 'ai-dialogue' | 'ai-meme' | 'smart-studio'
  | 'templates' | 'trending' | 'stickers' | 'fonts'
  | 'history' | 'projects' | 'profile' | 'settings' | 'help' | 'about';

export type CaptionStyle =
  | 'funny' | 'dark' | 'wholesome' | 'motivational' | 'educational'
  | 'corporate' | 'roast' | 'savage' | 'movie' | 'anime' | 'gaming' | 'professional';

export type Language =
  | 'english' | 'tamil' | 'hindi' | 'telugu' | 'malayalam'
  | 'kannada' | 'french' | 'german' | 'spanish' | 'japanese' | 'chinese';

export type CanvasFormat = 'square' | 'landscape' | 'portrait' | 'story' | 'custom';

export type LayerType = 'text' | 'image' | 'sticker' | 'shape' | 'drawing';

export type BlendMode =
  | 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken'
  | 'lighten' | 'color-dodge' | 'difference' | 'exclusion';

export type ImageFilter =
  | 'none' | 'vintage' | 'comic' | 'grayscale' | 'hdr'
  | 'pixel' | 'oil' | 'cartoon' | 'sketch' | 'neon' | 'glitch';

export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  color: string;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  opacity: number;
  letterSpacing: number;
  lineHeight: number;
  align: 'left' | 'center' | 'right';
  vertical: boolean;
  gradient: boolean;
  gradientFrom: string;
  gradientTo: string;
  background: string | null;
  borderRadius: number;
  uppercase: boolean;
}

export interface Layer {
  id: string;
  type: LayerType;
  name: string;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  blendMode: BlendMode;
  text?: string;
  textStyle?: TextStyle;
  src?: string;
  filter?: ImageFilter;
  flipH?: boolean;
  flipV?: boolean;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blur?: number;
  hue?: number;
  shape?: 'rect' | 'circle' | 'triangle' | 'star' | 'heart' | 'arrow' | 'line' | 'speech';
  fillColor?: string;
  strokeColor?: string;
  shapeStrokeWidth?: number;
  points?: { x: number; y: number }[];
  drawColor?: string;
  drawWidth?: number;
}

export interface MemeProject {
  id: string;
  name: string;
  format: CanvasFormat;
  canvasWidth: number;
  canvasHeight: number;
  background: string;
  layers: Layer[];
  createdAt: string;
  updatedAt: string;
  favorite: boolean;
  thumbnail?: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  image: string;
  width: number;
  height: number;
  trending?: boolean;
  viral?: boolean;
  platform?: string | null;
  tags?: string[];
  popularity?: number;
  topText?: string;
  bottomText?: string;
}

export interface Sticker {
  id: string;
  name: string;
  category: string;
  emoji: string;
}

export interface CaptionResult {
  id: string;
  text: string;
  style: CaptionStyle;
  language: Language;
  createdAt: string;
  favorite: boolean;
}

export interface UserSettings {
  theme: Theme;
  fontSize: 'small' | 'medium' | 'large';
  language: Language;
  autoSave: boolean;
  defaultFont: string;
  defaultStyle: CaptionStyle;
  exportQuality: 'standard' | 'high' | 'ultra' | '4k';
  canvasSize: CanvasFormat;
  highContrast: boolean;
}

export interface UserProfile {
  name: string;
  bio: string;
  avatar: string;
}

export const DEFAULT_TEXT_STYLE: TextStyle = {
  fontFamily: 'Inter', fontSize: 40, fontWeight: 700, fontStyle: 'normal',
  color: '#ffffff', strokeColor: '#000000', strokeWidth: 3,
  shadow: false, shadowColor: '#000000', shadowBlur: 4, opacity: 1,
  letterSpacing: 0, lineHeight: 1.3, align: 'center', vertical: false,
  gradient: false, gradientFrom: '#f59e0b', gradientTo: '#ef4444',
  background: null, borderRadius: 8, uppercase: false,
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark', fontSize: 'medium', language: 'english', autoSave: true,
  defaultFont: 'Inter', defaultStyle: 'funny', exportQuality: 'high',
  canvasSize: 'square', highContrast: false,
};

export const CANVAS_PRESETS: Record<CanvasFormat, { width: number; height: number; label: string }> = {
  square: { width: 1080, height: 1080, label: 'Square (1:1)' },
  landscape: { width: 1200, height: 630, label: 'Landscape (1.9:1)' },
  portrait: { width: 1080, height: 1350, label: 'Portrait (4:5)' },
  story: { width: 1080, height: 1920, label: 'Story (9:16)' },
  custom: { width: 1080, height: 1080, label: 'Custom' },
};

export const CAPTION_STYLES: { id: CaptionStyle; label: string; icon: string }[] = [
  { id: 'funny', label: 'Funny', icon: 'Laugh' },
  { id: 'dark', label: 'Dark Humor', icon: 'Skull' },
  { id: 'wholesome', label: 'Wholesome', icon: 'Heart' },
  { id: 'motivational', label: 'Motivational', icon: 'Flame' },
  { id: 'educational', label: 'Educational', icon: 'GraduationCap' },
  { id: 'corporate', label: 'Corporate', icon: 'Building2' },
  { id: 'roast', label: 'Roast', icon: 'Flame' },
  { id: 'savage', label: 'Savage', icon: 'Zap' },
  { id: 'movie', label: 'Movie Dialogue', icon: 'Clapperboard' },
  { id: 'anime', label: 'Anime Style', icon: 'Sparkles' },
  { id: 'gaming', label: 'Gaming Style', icon: 'Gamepad2' },
  { id: 'professional', label: 'Professional', icon: 'Briefcase' },
];

export const LANGUAGES: { id: Language; label: string; native: string }[] = [
  { id: 'english', label: 'English', native: 'English' },
  { id: 'tamil', label: 'Tamil', native: 'தமிழ்' },
  { id: 'hindi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'telugu', label: 'Telugu', native: 'తెలుగు' },
  { id: 'malayalam', label: 'Malayalam', native: 'മലയാളം' },
  { id: 'kannada', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'french', label: 'French', native: 'Français' },
  { id: 'german', label: 'German', native: 'Deutsch' },
  { id: 'spanish', label: 'Spanish', native: 'Español' },
  { id: 'japanese', label: 'Japanese', native: '日本語' },
  { id: 'chinese', label: 'Chinese', native: '中文' },
];

export const FONT_OPTIONS = [
  'Inter', 'Poppins', 'Montserrat', 'Roboto', 'Oswald',
  'Bebas Neue', 'Anton', 'Arial', 'Arial Black', 'Verdana',
  'Tahoma', 'Noto Sans', 'Impact', 'Bangers', 'Permanent Marker',
  'Comic Sans MS', 'Courier New', 'Georgia', 'Times New Roman',
  'Trebuchet MS', 'Garamond',
];

export const TEMPLATE_CATEGORIES = [
  'All', 'Trending', 'Viral', 'Classic',
  'Tamil', 'Tamil Cinema', 'Vijay', 'Ajith', 'Rajinikanth', 'Kamal Haasan',
  'Sivakarthikeyan', 'Dhanush',
  'Comedy', 'Reaction', 'Anime', 'Hollywood', 'Bollywood',
  'Sports', 'Cricket', 'Football', 'Gaming', 'Programming',
  'College', 'School', 'Office', 'Business',
  'Relationship', 'Friendship', 'Motivation', 'Politics', 'Technology',
  'Festival', 'Animals', 'Kids', 'Family', 'Nature',
  'Emotional', 'Wholesome',
  'Instagram', 'Facebook', 'Reddit', 'X (Twitter)', 'WhatsApp',
  'Education', 'Birthday', 'YouTube', 'Blank',
];

export const STICKER_CATEGORIES = [
  'All', 'Emoji', 'Animals', 'Faces', 'Arrows', 'Speech Bubble',
  'Gaming', 'Anime', 'Technology', 'Programming', 'Festival',
  'Tamil', 'Indian', 'Reaction', 'Icons',
];

export const BLEND_MODES: BlendMode[] = [
  'normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten',
  'color-dodge', 'difference', 'exclusion',
];

export const IMAGE_FILTERS: { id: ImageFilter; label: string }[] = [
  { id: 'none', label: 'None' }, { id: 'vintage', label: 'Vintage' },
  { id: 'comic', label: 'Comic' }, { id: 'grayscale', label: 'B&W' },
  { id: 'hdr', label: 'HDR' }, { id: 'pixel', label: 'Pixel' },
  { id: 'oil', label: 'Oil Paint' }, { id: 'cartoon', label: 'Cartoon' },
  { id: 'sketch', label: 'Sketch' }, { id: 'neon', label: 'Neon' },
  { id: 'glitch', label: 'Glitch' },
];

export const FILTER_CSS: Record<ImageFilter, string> = {
  none: 'none',
  vintage: 'sepia(0.6) contrast(1.1) brightness(0.9) saturate(0.8)',
  comic: 'contrast(1.8) saturate(1.5) brightness(1.1)',
  grayscale: 'grayscale(1) contrast(1.1)',
  hdr: 'contrast(1.4) saturate(1.6) brightness(1.05)',
  pixel: 'contrast(1.2)',
  oil: 'blur(0.5px) saturate(1.4) contrast(1.2)',
  cartoon: 'contrast(1.5) saturate(1.8) brightness(1.1)',
  sketch: 'grayscale(1) invert(0.15) contrast(1.3) brightness(1.1)',
  neon: 'saturate(2) contrast(1.3) brightness(1.2) hue-rotate(15deg)',
  glitch: 'saturate(1.5) contrast(1.4) hue-rotate(90deg)',
};
