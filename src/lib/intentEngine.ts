// Intent analysis engine — runs 100% offline, no paid APIs required.
// Converts natural-language prompts into scored template selections and caption context.

export type MemeCategory =
  | 'funny' | 'sad' | 'motivational' | 'programming' | 'gaming' | 'college'
  | 'sports' | 'technology' | 'office' | 'movies' | 'anime' | 'business'
  | 'politics' | 'education' | 'tamil' | 'indian' | 'relationship' | 'friendship'
  | 'reaction' | 'dark' | 'wholesome' | 'savage' | 'exam' | 'gym' | 'food';

export interface PromptIntent {
  primary: MemeCategory;
  secondary: MemeCategory[];
  confidence: number;          // 0–1
  keywords: string[];
  emotion: 'positive' | 'negative' | 'neutral' | 'sarcastic' | 'relatable';
  context: string;             // cleaned prompt for caption generation
  suggestedStyle: string;      // CaptionStyle
  suggestedDialogue: string;   // dialogue type key
}

export interface ScoredTemplate {
  id: string;
  score: number;
  category: string;
  image: string;
  width: number;
  height: number;
}

// Keyword → category mapping.  Multiple keywords can map to the same category.
const KEYWORD_MAP: Record<string, MemeCategory> = {
  // programming / tech
  'bug': 'programming', 'code': 'programming', 'coding': 'programming', 'developer': 'programming',
  'debug': 'programming', 'python': 'programming', 'javascript': 'programming', 'react': 'programming',
  'java': 'programming', 'git': 'programming', 'stackoverflow': 'programming', 'compiler': 'programming',
  'function': 'programming', 'loop': 'programming', 'syntax': 'programming', 'error': 'programming',
  'deploy': 'programming', 'server': 'programming', 'database': 'programming', 'api': 'programming',
  'frontend': 'programming', 'backend': 'programming', 'fullstack': 'programming', 'programmer': 'programming',
  'engineer': 'technology', 'software': 'programming', 'ai': 'technology', 'machine learning': 'technology',
  'html': 'programming', 'css': 'programming', 'typescript': 'programming', 'node': 'programming',
  'linux': 'programming', 'terminal': 'programming', 'script': 'programming', 'algorithm': 'programming',
  // gaming
  'game': 'gaming', 'gaming': 'gaming', 'gamer': 'gaming', 'fps': 'gaming', 'rpg': 'gaming',
  'controller': 'gaming', 'respawn': 'gaming', 'gameboss': 'gaming', 'quest': 'gaming', 'level': 'gaming',
  'minecraft': 'gaming', 'fortnite': 'gaming', 'valorant': 'gaming', 'pubg': 'gaming',
  // college / education / exam
  'exam': 'exam', 'test': 'exam', 'study': 'exam', 'homework': 'exam', 'assignment': 'exam',
  'grade': 'exam', 'fail': 'exam', 'pass': 'exam', 'marks': 'exam', 'result': 'exam',
  'lecture': 'college', 'college': 'college', 'university': 'college', 'campus': 'college',
  'semester': 'college', 'hostel': 'college', 'placement': 'college', 'internship': 'college',
  'teacher': 'education', 'professor': 'education', 'school': 'education', 'student': 'education',
  'education': 'education', 'class': 'education', 'classroom': 'education',
  // office / work
  'meeting': 'office', 'office': 'office', 'boss': 'office', 'work': 'office', 'deadline': 'office',
  'email': 'office', 'presentation': 'office', 'colleague': 'office', 'salary': 'office',
  'manager': 'office', 'corporate': 'office', 'office-startup': 'office', 'zoom': 'office',
  // relationship / friendship
  'friend': 'friendship', 'friendship': 'friendship', 'bestie': 'friendship', 'bro': 'friendship',
  'romantic-love': 'relationship', 'crush': 'relationship', 'date': 'relationship', 'breakup': 'relationship',
  'girlfriend': 'relationship', 'boyfriend': 'relationship', 'marry': 'relationship',
  'lend': 'friendship', 'borrow': 'friendship',
  // gym / fitness
  'gym': 'gym', 'workout': 'gym', 'fitness': 'gym', 'exercise': 'gym', 'diet': 'gym',
  'protein': 'gym', 'gains': 'gym', 'bench': 'gym', 'squat': 'gym', 'cardio': 'gym',
  // sports
  'cricket': 'sports', 'football': 'sports', 'soccer': 'sports', 'basketball': 'sports',
  'sport': 'sports', 'player': 'sports', 'match': 'sports', 'team': 'sports', 'win': 'sports',
  'ipl': 'sports', 'worldcup': 'sports', 'sports-goal': 'sports',
  // movies / anime
  'movie': 'movies', 'film': 'movies', 'actor': 'movies', 'cinema': 'movies', 'bollywood': 'movies',
  'hollywood': 'movies', 'villain': 'movies', 'hero': 'movies', 'drama': 'movies',
  'anime': 'anime', 'manga': 'anime', 'naruto': 'anime', 'onepiece': 'anime', 'otaku': 'anime',
  // tamil / indian
  'tamil': 'tamil', 'thala': 'tamil', 'thalaivar': 'tamil', 'vijay': 'tamil', 'rajini': 'tamil',
  'kollywood': 'tamil', 'chennai': 'tamil', 'vadivelu': 'tamil', 'meme': 'tamil',
  'india': 'indian', 'desi': 'indian', 'hindi': 'indian', 'diwali': 'indian',
  // motivational
  'motivation': 'motivational', 'inspire': 'motivational', 'dream': 'motivational',
  'success': 'motivational', 'hustle': 'motivational', 'grind': 'motivational',
  'goal': 'motivational', 'achieve': 'motivational',
  // sad / dark
  'sad': 'sad', 'crying': 'sad', 'depressed': 'sad', 'pain': 'sad', 'lonely': 'sad',
  'failed-sad': 'sad', 'failing': 'sad', 'lost': 'sad', 'hopeless': 'sad',
  'dark': 'dark', 'death': 'dark', 'suffer': 'dark',
  // reaction / funny
  'when': 'reaction', 'nobody': 'funny', 'pov': 'funny', 'monday': 'funny', 'friday': 'funny',
  'mood': 'funny', 'me': 'funny', 'relatable': 'reaction', 'literally': 'funny',
  // food
  'food': 'food', 'eat': 'food', 'hungry': 'food', 'pizza': 'food', 'biryani': 'food',
  'coffee': 'food', 'tea': 'food', 'snack': 'food',
  // wholesome
  'thank': 'wholesome', 'grateful': 'wholesome', 'happy': 'wholesome', 'joy': 'wholesome',
  'smile': 'wholesome', 'wholesome-love': 'wholesome', 'cute': 'wholesome',
  // business / politics
  'business': 'business', 'market': 'business', 'stock': 'business', 'invest': 'business',
  'startup': 'business', 'ceo': 'business', 'biz-money': 'business',
  'politics': 'politics', 'vote': 'politics', 'government': 'politics', 'politician': 'politics',
  'election': 'politics', 'minister': 'politics',
};

// Category → best CaptionStyle
const STYLE_MAP: Record<MemeCategory, string> = {
  programming: 'gaming', gaming: 'gaming', college: 'funny', exam: 'dark',
  office: 'corporate', sports: 'motivational', movies: 'movie', anime: 'anime',
  tamil: 'movie', indian: 'funny', technology: 'professional', relationship: 'wholesome',
  friendship: 'funny', motivational: 'motivational', gym: 'motivational', sad: 'dark',
  dark: 'dark', funny: 'funny', business: 'corporate', politics: 'roast',
  education: 'educational', reaction: 'funny', wholesome: 'wholesome', savage: 'savage',
  food: 'funny',
};

// Category → best dialogue type
const DIALOGUE_MAP: Record<MemeCategory, string> = {
  programming: 'programming', gaming: 'funny', college: 'funny', exam: 'funny',
  office: 'office', sports: 'motivational', movies: 'movie', anime: 'funny',
  tamil: 'tamil', indian: 'funny', technology: 'programming', relationship: 'funny',
  friendship: 'funny', motivational: 'motivational', gym: 'motivational', sad: 'funny',
  dark: 'funny', funny: 'funny', business: 'office', politics: 'funny',
  education: 'funny', reaction: 'funny', wholesome: 'motivational', savage: 'funny',
  food: 'funny',
};

// Category → recommended stickers (emojis)
export const CATEGORY_STICKERS: Record<string, string[]> = {
  programming: ['💻', '🐛', '🔥', '⭐', '✅', '❌', '🚀', '⚡'],
  gaming: ['🎮', '👾', '🏆', '⚔️', '🎯', '🔥', '💀', '🕹️'],
  gym: ['💪', '🏋️', '🔥', '⚡', '🏆', '🥇', '💯', '🦾'],
  college: ['📚', '🎓', '🍺', '😴', '💀', '😂', '📝', '🧠'],
  exam: ['📚', '😰', '💀', '😭', '📝', '⏰', '🤯', '✏️'],
  office: ['💼', '☕', '😴', '📊', '🤝', '📞', '📅', '😑'],
  motivational: ['🔥', '💪', '🏆', '⭐', '🚀', '💯', '👑', '⚡'],
  funny: ['😂', '🤣', '💀', '🤡', '😂', '🔥', '💯', '👀'],
  sad: ['😭', '💔', '😔', '🥺', '😢', '💀', '🌧️', '🫠'],
  relationship: ['❤️', '💔', '😘', '🥺', '😍', '😤', '💑', '🫂'],
  friendship: ['🤝', '🍻', '😂', '🤜', '🫂', '💯', '😎', '🤣'],
  sports: ['⚽', '🏏', '🏆', '💪', '🔥', '🥇', '🏃', '🎯'],
  movies: ['🎬', '🍿', '🎭', '🔥', '💀', '👑', '⭐', '🎥'],
  anime: ['🌸', '⚔️', '🥷', '💢', '💥', '🔥', '⭐', '👹'],
  technology: ['💻', '🤖', '⚡', '🔧', '🚀', '📱', '💡', '🔋'],
  food: ['🍕', '🍔', '🍟', '😋', '🤤', '☕', '🍰', '🔥'],
  tamil: ['🛕', '🦚', '🎭', '🌴', '🥁', '🎉', '🔥', '👑'],
  indian: ['🇮🇳', '🪔', '🎉', '🎊', '🥻', '🍛', '🪕', '🔥'],
  business: ['💼', '📈', '🤝', '💰', '📊', '🏢', '👔', '☕'],
  wholesome: ['🥰', '😊', '💕', '🤗', '🌟', '🙏', '❤️', '🌻'],
  reaction: ['😱', '🤯', '😭', '🤣', '😎', '🤔', '🙄', '😏'],
  dark: ['💀', '🖤', '🌧️', '🫠', '😵', '🥀', '🌑', '⚰️'],
  savage: ['🔥', '😎', '💀', '💯', '👑', '🤙', '⚡', '🦾'],
  education: ['📚', '🎓', '✏️', '🧠', '💡', '📖', '🏫', '📝'],
  politics: ['🗳️', '🏛️', '📰', '🎤', '📊', '🤔', '🌍', '⚖️'],
};

// Category → recommended font family
export const CATEGORY_FONTS: Record<string, string[]> = {
  programming: ['Impact', 'Arial Black', 'Montserrat'],
  gaming: ['Impact', 'Arial Black', 'Anton'],
  gym: ['Impact', 'Anton', 'Arial Black'],
  college: ['Impact', 'Montserrat', 'Arial Black'],
  exam: ['Impact', 'Arial Black', 'Anton'],
  office: ['Montserrat', 'Arial Black', 'Impact'],
  motivational: ['Anton', 'Impact', 'Arial Black'],
  funny: ['Impact', 'Arial Black', 'Montserrat'],
  sad: ['Montserrat', 'Impact', 'Arial Black'],
  relationship: ['Montserrat', 'Impact', 'Arial Black'],
  friendship: ['Impact', 'Arial Black', 'Montserrat'],
  sports: ['Anton', 'Impact', 'Arial Black'],
  movies: ['Impact', 'Anton', 'Arial Black'],
  anime: ['Impact', 'Anton', 'Montserrat'],
  technology: ['Montserrat', 'Arial Black', 'Impact'],
  food: ['Impact', 'Arial Black', 'Montserrat'],
  tamil: ['Impact', 'Arial Black', 'Anton'],
  indian: ['Impact', 'Arial Black', 'Montserrat'],
  business: ['Montserrat', 'Arial Black', 'Impact'],
  wholesome: ['Montserrat', 'Impact', 'Arial Black'],
  reaction: ['Impact', 'Arial Black', 'Anton'],
  dark: ['Impact', 'Arial Black', 'Anton'],
  savage: ['Anton', 'Impact', 'Arial Black'],
  education: ['Montserrat', 'Arial Black', 'Impact'],
  politics: ['Montserrat', 'Impact', 'Arial Black'],
};

// Category → recommended color schemes (text + stroke)
export const CATEGORY_COLORS: Record<string, { color: string; stroke: string }[]> = {
  programming: [{ color: '#ffffff', stroke: '#000000' }, { color: '#4ade80', stroke: '#000000' }, { color: '#60a5fa', stroke: '#000000' }],
  gaming: [{ color: '#ffffff', stroke: '#000000' }, { color: '#a78bfa', stroke: '#000000' }, { color: '#f472b6', stroke: '#000000' }],
  gym: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  college: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#60a5fa', stroke: '#000000' }],
  exam: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f87171', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  office: [{ color: '#ffffff', stroke: '#1e293b' }, { color: '#1e293b', stroke: '#ffffff' }, { color: '#3b82f6', stroke: '#000000' }],
  motivational: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }],
  funny: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#4ade80', stroke: '#000000' }],
  sad: [{ color: '#ffffff', stroke: '#000000' }, { color: '#94a3b8', stroke: '#000000' }, { color: '#64748b', stroke: '#000000' }],
  relationship: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f472b6', stroke: '#000000' }, { color: '#fb7185', stroke: '#000000' }],
  friendship: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#4ade80', stroke: '#000000' }],
  sports: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#22c55e', stroke: '#000000' }],
  movies: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#f472b6', stroke: '#000000' }],
  anime: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f472b6', stroke: '#000000' }, { color: '#a78bfa', stroke: '#000000' }],
  technology: [{ color: '#ffffff', stroke: '#000000' }, { color: '#60a5fa', stroke: '#000000' }, { color: '#22d3ee', stroke: '#000000' }],
  food: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  tamil: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  indian: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#22c55e', stroke: '#000000' }],
  business: [{ color: '#ffffff', stroke: '#1e293b' }, { color: '#1e293b', stroke: '#ffffff' }, { color: '#3b82f6', stroke: '#000000' }],
  wholesome: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f472b6', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  reaction: [{ color: '#ffffff', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }, { color: '#f87171', stroke: '#000000' }],
  dark: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f87171', stroke: '#000000' }, { color: '#64748b', stroke: '#000000' }],
  savage: [{ color: '#ffffff', stroke: '#000000' }, { color: '#f97316', stroke: '#000000' }, { color: '#fbbf24', stroke: '#000000' }],
  education: [{ color: '#ffffff', stroke: '#000000' }, { color: '#3b82f6', stroke: '#000000' }, { color: '#22c55e', stroke: '#000000' }],
  politics: [{ color: '#ffffff', stroke: '#000000' }, { color: '#3b82f6', stroke: '#000000' }, { color: '#f87171', stroke: '#000000' }],
};

export interface Recommendation {
  label: string;
  value: string;
  reason: string;
}

// Generate smart recommendations based on intent
export function getRecommendations(intent: PromptIntent): {
  fonts: Recommendation[];
  stickers: Recommendation[];
  styles: Recommendation[];
  colors: Recommendation[];
} {
  const cat = intent.primary;
  const fonts = (CATEGORY_FONTS[cat] || CATEGORY_FONTS.funny).slice(0, 3).map((f, i) => ({
    label: f, value: f, reason: i === 0 ? 'Best match for ' + cat : 'Alternative ' + i,
  }));
  const stickers = (CATEGORY_STICKERS[cat] || CATEGORY_STICKERS.funny).slice(0, 4).map((s, i) => ({
    label: s, value: s, reason: i === 0 ? 'Top pick' : 'Alternative ' + i,
  }));
  const styles = [intent.suggestedStyle, 'funny', 'wholesome'].slice(0, 3).map((s, i) => ({
    label: s, value: s, reason: i === 0 ? 'AI recommended' : 'Alternative ' + i,
  }));
  const colors = (CATEGORY_COLORS[cat] || CATEGORY_COLORS.funny).slice(0, 3).map((c, i) => ({
    label: `${c.color} / ${c.stroke}`, value: JSON.stringify(c), reason: i === 0 ? 'Best contrast' : 'Alternative ' + i,
  }));
  return { fonts, stickers, styles, colors };
}

function tokenize(text: string): string[] {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

function detectEmotion(tokens: string[]): PromptIntent['emotion'] {
  const negTokens = new Set(['fail', 'failed', 'sad', 'boring', 'hate', 'angry', 'tired', 'stress', 'bad', 'worst', 'broke', 'lost', 'late']);
  const posTokens = new Set(['happy', 'win', 'success', 'great', 'love', 'awesome', 'amazing', 'best', 'good', 'perfect']);
  const sarcasticTokens = new Set(['obviously', 'clearly', 'sure', 'totally', 'definitely', 'genius', 'brilliant']);
  const relatableTokens = new Set(['when', 'pov', 'me', 'literally', 'always', 'every', 'nobody', 'monday']);

  const neg = tokens.filter(t => negTokens.has(t)).length;
  const pos = tokens.filter(t => posTokens.has(t)).length;
  const sarc = tokens.filter(t => sarcasticTokens.has(t)).length;
  const rel = tokens.filter(t => relatableTokens.has(t)).length;

  if (rel > 0) return 'relatable';
  if (sarc > 0) return 'sarcastic';
  if (neg > pos) return 'negative';
  if (pos > neg) return 'positive';
  return 'neutral';
}

export function analyzeIntent(prompt: string): PromptIntent {
  const tokens = tokenize(prompt);
  const categoryScores: Partial<Record<MemeCategory, number>> = {};

  // Score via single-token matches
  for (const tok of tokens) {
    const cat = KEYWORD_MAP[tok];
    if (cat) categoryScores[cat] = (categoryScores[cat] || 0) + 2;
  }

  // Score via bigram matches
  for (let i = 0; i < tokens.length - 1; i++) {
    const bigram = `${tokens[i]} ${tokens[i + 1]}`;
    const cat = KEYWORD_MAP[bigram];
    if (cat) categoryScores[cat] = (categoryScores[cat] || 0) + 3;
  }

  // Sort categories by score
  const sorted = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]) as [MemeCategory, number][];

  let primary: MemeCategory = 'funny';
  let secondary: MemeCategory[] = [];
  let confidence = 0;

  if (sorted.length > 0) {
    primary = sorted[0][0];
    confidence = Math.min(1, sorted[0][1] / 6);
    secondary = sorted.slice(1, 4).map(s => s[0]);
  } else {
    // Fallback: fuzzy pattern matching
    const p = prompt.toLowerCase();
    if (/\b(monday|friday|weekend)\b/.test(p)) { primary = 'reaction'; confidence = 0.4; }
    else if (/\b(can.t|cant|cannot)\b/.test(p)) { primary = 'reaction'; confidence = 0.3; }
    else if (/\b(my |i |me )\b/.test(p)) { primary = 'reaction'; confidence = 0.25; }
  }

  const emotion = detectEmotion(tokens);
  const keywords = tokens.filter(t => KEYWORD_MAP[t]);

  return {
    primary, secondary, confidence, keywords, emotion,
    context: prompt.trim() || 'this',
    suggestedStyle: STYLE_MAP[primary] || 'funny',
    suggestedDialogue: DIALOGUE_MAP[primary] || 'funny',
  };
}

// ── Trending / platform detection ──────────────────────────────────────────
// Detects when the user is asking for trending, viral, or platform-specific memes.
export type TrendingKind = 'trending' | 'viral' | 'latest' | null;
export type Platform = 'instagram' | 'facebook' | 'reddit' | 'twitter' | 'whatsapp' | null;

export interface TrendingIntent {
  kind: TrendingKind;
  platform: Platform;
  tamil: boolean;
}

const PLATFORM_MAP: Record<string, Platform> = {
  'instagram': 'instagram', 'ig': 'instagram', 'insta': 'instagram',
  'facebook': 'facebook', 'fb': 'facebook',
  'reddit': 'reddit',
  'twitter': 'twitter', 'x': 'twitter', 'x twitter': 'twitter',
  'whatsapp': 'whatsapp', 'wa': 'whatsapp',
};

export function detectTrendingIntent(prompt: string): TrendingIntent {
  const lower = prompt.toLowerCase();
  const tokens = lower.split(/\s+/);

  let kind: TrendingKind = null;
  if (/\b(viral)\b/.test(lower)) kind = 'viral';
  else if (/\b(trending|hot|popular|now)\b/.test(lower)) kind = 'trending';
  else if (/\b(latest|new|fresh)\b/.test(lower)) kind = 'latest';

  let platform: Platform = null;
  for (const [kw, plat] of Object.entries(PLATFORM_MAP)) {
    if (tokens.includes(kw)) { platform = plat; break; }
  }

  const tamil = /\b(tamil|thala|thalaivar|kollywood|vadivelu|chennai)\b/.test(lower);

  return { kind, platform, tamil };
}

// Score every local template against the detected intent.
// Returns templates sorted by relevance, highest first.
export function scoreTemplates<T extends { id: string; category: string; image: string; width: number; height: number }>(
  templates: T[],
  intent: PromptIntent,
): (T & { score: number })[] {
  const CATEGORY_SCORE: Record<string, number> = {
    [intent.primary]: 10,
    ...Object.fromEntries(intent.secondary.map((c, i) => [c, 6 - i * 2])),
  };

  // Normalise template category to lowercase for matching
  const scored = templates.map(t => {
    const cat = t.category.toLowerCase().replace(/\s+/g, '');
    const primaryLow = intent.primary.toLowerCase();

    // Direct match
    let score = CATEGORY_SCORE[cat] || 0;

    // Partial/alias matches
    if (cat.includes(primaryLow) || primaryLow.includes(cat)) score += 5;
    for (const sec of intent.secondary) {
      if (cat.includes(sec.toLowerCase()) || sec.toLowerCase().includes(cat)) score += 2;
    }

    // Keyword matches in category name
    for (const kw of intent.keywords) {
      if (cat.includes(kw)) score += 3;
    }

    // Small random jitter so equal-score templates vary across calls
    score += Math.random() * 0.5;

    return { ...t, score };
  });

  return scored.sort((a, b) => b.score - a.score);
}

// Given a prompt history, ensure next batch doesn't repeat the same image URLs
const usedImages = new Set<string>();
export function markUsed(url: string) { usedImages.add(url); }
export function clearUsed() { usedImages.clear(); }

export function dedupeImages<T extends { image: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.image) || usedImages.has(item.image)) return false;
    seen.add(item.image);
    return true;
  });
}

// Generate 5 distinct layout variants for a meme
export type LayoutVariant = {
  name: string;
  topY: number;      // % from top
  bottomY: number;   // % from top
  fontSize: number;
  fontFamily: string;
  uppercase: boolean;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  gradient: boolean;
  gradientFrom: string;
  gradientTo: string;
};

// 5 truly distinct layout presets — each uses a different font, color scheme,
// text position, and visual style so every variant looks unique.
const LAYOUT_PRESETS: LayoutVariant[] = [
  { name: 'Classic', topY: 5, bottomY: 90, fontSize: 38, fontFamily: 'Inter', uppercase: false, color: '#ffffff', strokeColor: '#000000', strokeWidth: 3, shadow: false, gradient: false, gradientFrom: '', gradientTo: '' },
  { name: 'Bold', topY: 4, bottomY: 88, fontSize: 36, fontFamily: 'Poppins', uppercase: false, color: '#ffffff', strokeColor: '#000000', strokeWidth: 3, shadow: false, gradient: false, gradientFrom: '', gradientTo: '' },
  { name: 'Accent', topY: 5, bottomY: 87, fontSize: 38, fontFamily: 'Montserrat', uppercase: false, color: '#ffffff', strokeColor: '#f97316', strokeWidth: 2, shadow: false, gradient: false, gradientFrom: '', gradientTo: '' },
  { name: 'Clean', topY: 6, bottomY: 87, fontSize: 34, fontFamily: 'Roboto', uppercase: false, color: '#ffffff', strokeColor: '#1e293b', strokeWidth: 2, shadow: true, gradient: false, gradientFrom: '', gradientTo: '' },
  { name: 'Impact', topY: 4, bottomY: 90, fontSize: 40, fontFamily: 'Oswald', uppercase: true, color: '#ffffff', strokeColor: '#000000', strokeWidth: 3, shadow: false, gradient: false, gradientFrom: '', gradientTo: '' },
];

export function getLayoutPresets(): LayoutVariant[] { return LAYOUT_PRESETS; }

// Build 5 truly distinct layouts for a category, each with a different
// font + color combination from the category's recommended sets.
export function buildVariantLayouts(category: string): LayoutVariant[] {
  const fonts = CATEGORY_FONTS[category] || CATEGORY_FONTS.funny;
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.funny;

  return LAYOUT_PRESETS.map((preset, i) => {
    const font = fonts[i % fonts.length];
    const colorScheme = colors[i % colors.length];
    return {
      ...preset,
      fontFamily: font,
      color: colorScheme.color,
      strokeColor: colorScheme.stroke,
      name: `${preset.name} · ${font}`,
    };
  });
}

// Get recommended stickers for a category
export function getRecommendedStickers(category: string, count = 4): string[] {
  return (CATEGORY_STICKERS[category] || CATEGORY_STICKERS.funny).slice(0, count);
}
