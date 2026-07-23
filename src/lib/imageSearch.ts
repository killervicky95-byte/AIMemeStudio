// Image search engine — fetches relevant, unique images for each meme category.
// Uses Wikimedia Commons API (free, no key, CORS-enabled) as primary source,
// with Picsum Photos as fallback. No paid APIs required.

export interface SearchImage {
  url: string;
  thumb: string;
  alt: string;
  source: 'wikimedia' | 'picsum';
  width: number;
  height: number;
  clean: boolean;       // true = no text/captions/logos/watermarks detected
  rejectionReason?: string;
}

// ── Clean template validation ─────────────────────────────────────────────
// Rejects any image whose title/alt contains indicators of pre-existing
// text, captions, stickers, logos, watermarks, or meme overlays.
const DIRTY_PATTERNS = [
  'meme', 'caption', 'text on', 'overlay', 'watermark', 'logo',
  'sticker', 'speech bubble', 'comic sans', 'impact font',
  'rage comic', 'advice animal', 'image macro', 'demotivational',
  'reaction image', 'template text', 'top text', 'bottom text',
  'trollface', 'forever alone', 'rage face',
];

function isCleanImage(title: string): { clean: boolean; reason?: string } {
  const lower = title.toLowerCase();
  for (const pattern of DIRTY_PATTERNS) {
    if (lower.includes(pattern)) {
      return { clean: false, reason: `Contains "${pattern}"` };
    }
  }
  return { clean: true };
}

// ── Precise keyword sets per category ──────────────────────────────────────
// Used for Wikimedia Commons search queries. Each category has 8+ variants
// so repeated generations always pull different images.
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  gym: [
    'gym fitness', 'weightlifting', 'bodybuilding', 'dumbbell exercise',
    'barbell training', 'fitness workout', 'gym equipment', 'muscle training',
    'treadmill running', 'kettlebell',
  ],
  programming: [
    'computer programming', 'software developer', 'source code', 'laptop coding',
    'computer keyboard', 'programmer desk', 'software engineering', 'coding screen',
    'developer workspace', 'computer terminal',
  ],
  gaming: [
    'video game controller', 'gaming computer', 'esports tournament', 'gaming console',
    'computer game', 'gaming headset', 'arcade game', 'gaming setup',
    'playstation controller', 'gaming keyboard',
  ],
  college: [
    'university campus', 'college students', 'university building', 'campus library',
    'student graduation', 'lecture hall', 'college dormitory', 'student backpack',
    'university lecture', 'campus life',
  ],
  exam: [
    'student studying', 'examination room', 'student writing', 'study desk books',
    'library studying', 'exam paper', 'student books', 'cramming exam',
    'open book study', 'student reading',
  ],
  office: [
    'office workspace', 'business meeting', 'corporate office', 'office desk computer',
    'business people', 'conference room', 'office workers', 'laptop office',
    'business presentation', 'modern office',
  ],
  motivational: [
    'mountain sunrise', 'success achievement', 'person running', 'mountain summit',
    'winner trophy', 'determination', 'athlete victory', 'goal achievement',
    'inspiration quote', 'sunrise hope',
  ],
  funny: [
    'laughing person', 'surprised face', 'funny expression', 'comedy',
    'person pointing', 'shocked reaction', 'amused face', 'humor',
    'silly expression', 'happy face',
  ],
  sad: [
    'sad person', 'lonely bench', 'rain window', 'melancholy',
    'person alone', 'solitary figure', 'rainy day', 'somber mood',
    'tears', 'grief',
  ],
  relationship: [
    'couple love', 'romantic couple', 'couple holding hands', 'wedding couple',
    'couple walking', 'romance', 'relationship', 'couple embrace',
    'date night', 'love hearts',
  ],
  friendship: [
    'friends together', 'group friends', 'best friends', 'friendship',
    'friends laughing', 'friends group', 'buddies', 'friends outdoor',
    'friend hug', 'friends fun',
  ],
  sports: [
    'cricket match', 'football soccer', 'basketball game', 'tennis player',
    'stadium crowd', 'athlete running', 'sports competition', 'swimming pool',
    'marathon runners', 'sports victory',
  ],
  movies: [
    'cinema theater', 'movie popcorn', 'film projector', 'cinema screen',
    'movie camera', 'film reel', 'cinema seats', 'film production',
    'movie poster', 'drive-in theater',
  ],
  anime: [
    'anime art', 'manga comic', 'japanese animation', 'cosplay costume',
    'anime convention', 'manga book', 'japanese cartoon', 'anime character',
    'comic convention', 'anime style art',
  ],
  technology: [
    'technology gadgets', 'smartphone', 'artificial intelligence', 'circuit board',
    'computer chips', 'digital screen', 'tech innovation', 'robotics',
    'virtual reality', 'data center',
  ],
  food: [
    'pizza food', 'burger food', 'indian food thali', 'coffee cup',
    'street food', 'restaurant food', 'fast food', 'dessert sweet',
    'cooking kitchen', 'food plate',
  ],
  tamil: [
    'tamil nadu temple', 'south india culture', 'bharatanatyam dance', 'tamil festival',
    'south indian food', 'tamil architecture', 'indian classical music', 'kolam rangoli',
    'tamil new year', 'south india village',
  ],
  indian: [
    'india gate', 'indian festival', 'diwali lights', 'indian wedding',
    'indian street', 'holi festival colors', 'indian culture', 'bollywood dance',
    'indian food', 'india monument',
  ],
  business: [
    'business handshake', 'corporate building', 'stock market', 'business meeting',
    'entrepreneur laptop', 'office building', 'business suit', 'startup team',
    'growth chart', 'business presentation',
  ],
  wholesome: [
    'happy family', 'puppy dog', 'smiling child', 'kindness helping',
    'warm hug', 'grandparents love', 'community gathering', 'happy senior',
    'children playing', 'cute animals',
  ],
  reaction: [
    'surprised face', 'shocked expression', 'facepalm', 'eye roll',
    'disbelief', 'confused person', 'jaw drop', 'smug smile',
    'suspicious look', 'dramatic reaction',
  ],
  dark: [
    'dark forest night', 'storm clouds', 'moody portrait', 'dark alley',
    'foggy night', 'silhouette dark', 'gothic atmosphere', 'shadow figure',
    'rainy night street', 'eerie mood',
  ],
  savage: [
    'confident pose', 'sunglasses style', 'power stance', 'attitude portrait',
    'cool expression', 'swagger walk', 'alpha pose', 'bold fashion',
    'fierce look', 'dominant posture',
  ],
  education: [
    'classroom students', 'teacher blackboard', 'library books', 'school building',
    'graduation ceremony', 'open book', 'study lamp', 'school children',
    'university graduation', 'learning education',
  ],
  politics: [
    'parliament building', 'political rally', 'voting ballot', 'government building',
    'election campaign', 'political speech', 'democracy protest', 'capitol building',
    'politician podium', 'civic engagement',
  ],
};

// ── Cache: category → fetched images (5 min TTL) ───────────────────────────
const imageCache = new Map<string, { images: SearchImage[]; ts: number }>();
const CACHE_TTL = 5 * 60 * 1000;

// ── Session dedup: tracks URLs used in current generation ──────────────────
const sessionUsed = new Set<string>();
export function clearImageSession() { sessionUsed.clear(); }
export function markSessionUsed(url: string) { sessionUsed.add(url); }

// ── Picsum URL builder (deterministic by seed, always a real photo) ─────────
function picsumUrl(seed: string, w = 800, h = 800): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
}

// ── Wikimedia Commons API search (free, no key, CORS-enabled) ───────────────
// Returns image thumbnails + full URLs for the given search term.
async function searchWikimedia(term: string, count: number): Promise<SearchImage[]> {
  // Add negative search terms to exclude pre-edited meme/caption/text images
  const cleanTerm = `${term} -meme -caption -"text on" -watermark -logo -sticker -"speech bubble" -"rage comic" -"image macro" -demotivational -"top text" -"bottom text" -trollface`;
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&` +
    `generator=search&gsrnamespace=6&gsrlimit=${count}&gsrsearch=${encodeURIComponent(cleanTerm)}`;

  try {
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error('Wikimedia fetch failed');
    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return [];

    const images: SearchImage[] = [];
    for (const page of Object.values<any>(pages)) {
      const title = page.title || term;
      const imgInfo = page.imageinfo?.[0];
      if (imgInfo) {
        const fullUrl = imgInfo.url;
        const thumbUrl = imgInfo.thumburl || fullUrl;
        if (fullUrl && !sessionUsed.has(fullUrl)) {
          const altName = title.replace(/^File:/, '');
          const { clean, reason } = isCleanImage(altName);
          images.push({
            url: fullUrl,
            thumb: thumbUrl,
            alt: altName,
            source: 'wikimedia',
            width: imgInfo.width || 800,
            height: imgInfo.height || 800,
            clean,
            rejectionReason: reason,
          });
        }
      }
    }
    return images;
  } catch {
    return [];
  }
}

// ── Build an image pool for a category + prompt ────────────────────────────
// Tries Wikimedia first, falls back to Picsum with category-based seeds.
export async function buildImagePool(
  category: string,
  _prompt: string,
  count: number,
): Promise<SearchImage[]> {
  const keywords = CATEGORY_KEYWORDS[category] || CATEGORY_KEYWORDS.funny;

  // Pick 2-3 keyword variants to search (rotates each call for variety)
  const startIdx = Math.floor(Math.random() * keywords.length);
  const selectedKeywords: string[] = [];
  for (let i = 0; i < 3; i++) {
    selectedKeywords.push(keywords[(startIdx + i) % keywords.length]);
  }

  // Try Wikimedia for each keyword until we have enough images
  const allImages: SearchImage[] = [];
  for (const kw of selectedKeywords) {
    if (allImages.length >= count) break;
    const cacheKey = `wm:${kw}`;
    const cached = imageCache.get(cacheKey);
    let images: SearchImage[];
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      images = cached.images.filter(img => !sessionUsed.has(img.url));
    } else {
      images = await searchWikimedia(kw, Math.ceil(count / 2));
      if (images.length > 0) imageCache.set(cacheKey, { images, ts: Date.now() });
    }
    allImages.push(...images);
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  const deduped = allImages.filter(img => {
    if (seen.has(img.url) || sessionUsed.has(img.url)) return false;
    seen.add(img.url);
    return true;
  });

  // If Wikimedia didn't return enough, fill with Picsum (category-seeded)
  const result = deduped.slice(0, count);
  const baseSig = Date.now() % 100000;
  let fillIdx = 0;
  while (result.length < count) {
    const kw = keywords[(startIdx + fillIdx) % keywords.length];
    const seed = `${kw}-${baseSig}-${fillIdx}`;
    const url = picsumUrl(seed);
    if (!seen.has(url) && !sessionUsed.has(url)) {
      seen.add(url);
      result.push({ url, thumb: url, alt: kw, source: 'picsum', width: 800, height: 800, clean: true });
    }
    fillIdx++;
    if (fillIdx > 30) break; // safety
  }

  return result;
}

// ── Select N distinct images for the 5 meme variants ────────────────────────
export async function selectVariantImages(
  category: string,
  prompt: string,
  variantCount: number,
): Promise<SearchImage[]> {
  // Over-fetch so we have options for clean filtering
  const pool = await buildImagePool(category, prompt, variantCount * 4);

  const selected: SearchImage[] = [];
  const usedUrls = new Set<string>();

  // First pass: only pick images that passed the clean filter
  for (const img of pool) {
    if (img.clean && !usedUrls.has(img.url) && selected.length < variantCount) {
      selected.push(img);
      usedUrls.add(img.url);
    }
  }

  // Second pass: if we still don't have enough, fall back to non-clean images
  // (better to show something than nothing — the editor can crop/overlay)
  for (const img of pool) {
    if (!img.clean && selected.length < variantCount && !usedUrls.has(img.url)) {
      selected.push(img);
      usedUrls.add(img.url);
    }
  }

  // Fill remaining slots with Picsum fallbacks if needed
  const baseSig = Date.now() % 100000;
  while (selected.length < variantCount) {
    const seed = `${category}-fallback-${selected.length}-${baseSig}`;
    const url = picsumUrl(seed);
    if (!usedUrls.has(url)) {
      selected.push({ url, thumb: url, alt: category, source: 'picsum', width: 800, height: 800, clean: true });
      usedUrls.add(url);
    }
  }

  // Mark all selected as used in this session
  selected.forEach(img => sessionUsed.add(img.url));
  return selected;
}

// ── Get extra image pool for the UI grid (20 images to browse/swap) ──────────
export async function getSwapPool(
  category: string,
  prompt: string,
): Promise<SearchImage[]> {
  return buildImagePool(category, prompt, 20);
}
