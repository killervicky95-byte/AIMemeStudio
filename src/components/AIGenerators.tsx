import { useState, useCallback, useRef } from 'react';
import {
  Wand2, Sparkles, RefreshCw, Image as ImageIcon, Loader2,
  ChevronRight, Shuffle, Check, Copy, ArrowRight, Edit3,
  MessageSquare, MessagesSquare, X, Zap, Brain, Target,
  Flame, TrendingUp, Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAPTION_STYLES, LANGUAGES, DEFAULT_TEXT_STYLE } from '../types';
import type { CaptionStyle, Language, MemeProject, TextStyle } from '../types';
import { analyzeIntent, buildVariantLayouts, getRecommendations } from '../lib/intentEngine';
import type { PromptIntent, LayoutVariant } from '../lib/intentEngine';
import { selectVariantImages, getSwapPool, clearImageSession } from '../lib/imageSearch';
import type { SearchImage } from '../lib/imageSearch';
import { generateCaptions, generateDialogue, clearCaptionHistory, DIALOGUE_TYPE_OPTIONS } from '../lib/aiEngine';
import { getTemplateSuggestions, clearTemplateSession } from '../lib/templateEngine';
import type { TemplateSuggestion } from '../lib/templateEngine';
import { getIcon } from '../lib/icons';

function StyleIcon({ name, className }: { name: string; className?: string }) { const I = getIcon(name) || Sparkles; return <I className={className} />; }

interface GeneratedMeme {
  id: string;
  imageUrl: string;
  thumb: string;
  topText: string;
  bottomText: string;
  layout: LayoutVariant;
  captions: string[];
  dialogues: string[];
  stickers: string[];
  category: string;
  intent: PromptIntent;
}

interface ImageResult {
  url: string;
  thumb: string;
  label: string;
}

// Build a full MemeProject from a GeneratedMeme for opening in the editor
function memeToProject(meme: GeneratedMeme, name: string): MemeProject {
  const W = 800, H = 800;
  const topStyle: TextStyle = {
    ...DEFAULT_TEXT_STYLE,
    fontFamily: meme.layout.fontFamily,
    fontSize: meme.layout.fontSize,
    color: meme.layout.color,
    strokeColor: meme.layout.strokeColor,
    strokeWidth: meme.layout.strokeWidth,
    shadow: meme.layout.shadow,
    gradient: meme.layout.gradient,
    gradientFrom: meme.layout.gradientFrom,
    gradientTo: meme.layout.gradientTo,
    uppercase: meme.layout.uppercase,
  };
  return {
    id: crypto.randomUUID(), name, format: 'custom', canvasWidth: W, canvasHeight: H, background: '#ffffff',
    layers: [
      { id: crypto.randomUUID(), type: 'image', name: 'BG', visible: true, locked: false, x: 0, y: 0, width: W, height: H, rotation: 0, opacity: 1, blendMode: 'normal', src: meme.imageUrl, filter: 'none', flipH: false, flipV: false, brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0 },
      { id: crypto.randomUUID(), type: 'text', name: 'Top Text', visible: true, locked: false, x: 40, y: Math.round(H * meme.layout.topY / 100), width: W - 80, height: 80, rotation: 0, opacity: 1, blendMode: 'normal', text: meme.topText, textStyle: topStyle },
      { id: crypto.randomUUID(), type: 'text', name: 'Bottom Text', visible: true, locked: false, x: 40, y: Math.round(H * meme.layout.bottomY / 100), width: W - 80, height: 80, rotation: 0, opacity: 1, blendMode: 'normal', text: meme.bottomText, textStyle: topStyle },
    ],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), favorite: false,
  };
}

export function SmartMemeStudio() {
  const { setView, setCurrentProject, showToast } = useApp();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<CaptionStyle>('funny');
  const [lang, setLang] = useState<Language>('english');
  const [loading, setLoading] = useState(false);
  const [generatedMemes, setGeneratedMemes] = useState<GeneratedMeme[]>([]);
  const [currentIntent, setCurrentIntent] = useState<PromptIntent | null>(null);
  const [imagePool, setImagePool] = useState<ImageResult[]>([]);
  const [selectedMemeIdx, setSelectedMemeIdx] = useState<number | null>(null);
  const [swappingIdx, setSwappingIdx] = useState<number | null>(null);
  const [templateSuggestions, setTemplateSuggestions] = useState<TemplateSuggestion | null>(null);
  const generationRef = useRef(0);

  const generate = useCallback(async () => {
    if (!prompt.trim()) { showToast('Describe your meme idea first!', 'error'); return; }
    clearImageSession();
    clearCaptionHistory();
    clearTemplateSession();
    const gen = ++generationRef.current;
    setLoading(true);
    setGeneratedMemes([]);
    setCurrentIntent(null);
    setImagePool([]);
    setTemplateSuggestions(null);

    // Step 1: Analyze intent (sync, instant)
    const intent = analyzeIntent(prompt);
    if (gen !== generationRef.current) return;
    setCurrentIntent(intent);

    // Step 2: Fetch 5 distinct, category-matched images from Wikimedia Commons
    const variantImages = await selectVariantImages(intent.primary, prompt, 5);

    // Step 3: Fetch 20-image swap pool for the UI grid
    const swapImages = await getSwapPool(intent.primary, prompt);

    // Step 3b: Fetch template suggestions (Top 20, trending, classic, Tamil, recent)
    const suggestions = await getTemplateSuggestions(prompt);

    if (gen !== generationRef.current) return;

    const pool: ImageResult[] = swapImages.map(img => ({
      url: img.url, thumb: img.thumb, label: img.alt,
    }));
    setImagePool(pool);

    // Step 4: Build 5 distinct layouts (different font + color per variant)
    const layouts = buildVariantLayouts(intent.primary);

    // Step 5: Generate captions and dialogues
    const captions = generateCaptions(prompt, style, lang, 20);
    const dialogues = generateDialogue(prompt, intent.suggestedDialogue, 6);

    // Step 6: No auto-stickers — clean, professional templates per design rules.
    // Users can add stickers manually in the editor if desired.

    // Step 7: Assemble 5 meme variants — each gets a DIFFERENT image + caption + layout + font + color
    const memes: GeneratedMeme[] = variantImages.map((img: SearchImage, i: number) => {
      const layout = layouts[i % layouts.length];
      const topCap = captions[i * 2] || captions[i] || '';
      const bottomCap = captions[i * 2 + 1] || '';
      return {
        id: crypto.randomUUID(),
        imageUrl: img.url,
        thumb: img.thumb,
        topText: topCap,
        bottomText: bottomCap,
        layout,
        captions: captions.slice(i * 2, i * 2 + 8).filter(Boolean),
        dialogues: dialogues.slice(0, 3),
        stickers: [], // No default stickers — clean professional look
        category: intent.primary,
        intent,
      };
    });

    if (gen !== generationRef.current) return;
    setGeneratedMemes(memes);
    setTemplateSuggestions(suggestions);
    setLoading(false);
    if (memes.length === 0) { showToast('No images found — try a more specific prompt', 'error'); }
    else { showToast(`Generated ${memes.length} unique memes!`, 'success'); }
  }, [prompt, style, lang, showToast]);

  const regenerate = useCallback(() => {
    if (!prompt.trim()) return;
    clearImageSession();
    generate();
  }, [prompt, generate]);

  const swapImage = useCallback((memeIdx: number, newUrl: string) => {
    setGeneratedMemes(prev => prev.map((m, i) => i === memeIdx ? { ...m, imageUrl: newUrl, thumb: newUrl } : m));
    setSwappingIdx(null);
    showToast('Image swapped', 'success');
  }, [showToast]);

  const swapCaption = useCallback((memeIdx: number, captionIdx: number) => {
    setGeneratedMemes(prev => prev.map((m, i) => {
      if (i !== memeIdx) return m;
      const caps = m.captions;
      return { ...m, topText: caps[captionIdx] || m.topText, bottomText: caps[captionIdx + 1] || m.bottomText };
    }));
  }, []);

  const updateTopText = (memeIdx: number, text: string) => setGeneratedMemes(prev => prev.map((m, i) => i === memeIdx ? { ...m, topText: text } : m));
  const updateBottomText = (memeIdx: number, text: string) => setGeneratedMemes(prev => prev.map((m, i) => i === memeIdx ? { ...m, bottomText: text } : m));

  const openInEditor = (meme: GeneratedMeme) => {
    const project = memeToProject(meme, `AI Meme – ${prompt.slice(0, 25)}`);
    setCurrentProject(project);
    setView('editor');
  };

  const EXAMPLE_PROMPTS = [
    'I failed my exam', 'Monday mood', 'My friend borrowed money', 'My coding bug',
    'College life', 'Placement interview', 'Office meeting', 'Gym motivation',
    'Tamil engineer', 'Python developer', 'React developer', 'Weekend plans vs reality',
  ];

  return (
    <div className="space-y-8 fade-in-up pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl px-6 py-12 text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-pink-500/5 to-rose-500/10" />
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-orange-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass mb-4 text-sm">
            <Brain className="w-4 h-4 text-orange-400" />
            <span style={{ color: 'var(--text-secondary)' }}>AI understands your intent — never the same meme twice</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
            <span className="gradient-text">Smart AI Meme Studio</span>
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Describe any situation. The AI detects your intent, finds the perfect images, generates unique captions and dialogues, and creates 5 completely different meme variants.
          </p>
        </div>
      </div>

      {/* Prompt input */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Target className="w-5 h-5 text-orange-400" />
          <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Describe your meme</h2>
        </div>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate(); }}
          placeholder="e.g. &quot;I failed my exam&quot;  •  &quot;Monday mood&quot;  •  &quot;My coding bug at 3 AM&quot;"
          className="input-field min-h-[96px] resize-none text-base"
          aria-label="Meme prompt"
        />

        {/* Example prompts */}
        <div>
          <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>Try:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map(ex => (
              <button key={ex} onClick={() => setPrompt(ex)} className="chip text-xs hover:border-orange-500 transition-all">{ex}</button>
            ))}
          </div>
        </div>

        {/* Style + Language */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>CAPTION STYLE</label>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {CAPTION_STYLES.map(s => (
                <button key={s.id} onClick={() => setStyle(s.id)} className={`chip text-xs ${style === s.id ? 'active' : ''}`}>
                  <StyleIcon name={s.icon} className="w-3 h-3" /> {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>LANGUAGE</label>
            <select value={lang} onChange={e => setLang(e.target.value as Language)} className="input-field py-2.5">
              {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label} ({l.native})</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={generate} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 text-base py-3.5">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing intent...</> : <><Wand2 className="w-5 h-5" /> Generate 5 Unique Memes</>}
          </button>
          {generatedMemes.length > 0 && (
            <button onClick={regenerate} className="btn-secondary flex items-center gap-2 px-5" title="Regenerate with different images and captions">
              <Shuffle className="w-4 h-4" /> Regenerate
            </button>
          )}
        </div>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-orange-400 animate-pulse" />
            <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Analyzing intent → Searching clean templates (Wikimedia Commons) → Validating no captions/logos/watermarks → Generating captions → Building 5 unique variants...
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden glass">
                <div className="aspect-square shimmer" />
                <div className="p-3 space-y-2">
                  <div className="h-4 rounded shimmer w-3/4" />
                  <div className="h-3 rounded shimmer w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Intent analysis badge + recommendations */}
      {currentIntent && !loading && (
        <>
          <div className="card !p-4 flex flex-wrap items-center gap-3">
            <Brain className="w-5 h-5 text-orange-400 flex-shrink-0" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>AI detected:</span>
              <span className="chip active text-xs">{currentIntent.primary}</span>
              {currentIntent.secondary.slice(0, 2).map(s => <span key={s} className="chip text-xs">{s}</span>)}
              <span className="chip text-xs">{currentIntent.emotion}</span>
              {currentIntent.confidence > 0.5 && <span className="text-xs text-emerald-400 flex items-center gap-1"><Check className="w-3 h-3" /> High confidence</span>}
            </div>
          </div>

          {/* Smart Recommendations */}
          <div className="card !p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-orange-400" />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>AI Recommendations</h3>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>FONTS</p>
                <div className="flex flex-wrap gap-1.5">
                  {getRecommendations(currentIntent).fonts.map((r, i) => (
                    <span key={i} className="chip text-xs" style={{ fontFamily: r.value }}>{r.label}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>STICKERS</p>
                <div className="flex flex-wrap gap-1.5 text-lg">
                  {getRecommendations(currentIntent).stickers.map((r, i) => (
                    <span key={i} className="chip text-xs">{r.label}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>STYLES</p>
                <div className="flex flex-wrap gap-1.5">
                  {getRecommendations(currentIntent).styles.map((r, i) => (
                    <span key={i} className="chip text-xs capitalize">{r.label}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>COLOR SCHEMES</p>
                <div className="flex flex-wrap gap-1.5">
                  {getRecommendations(currentIntent).colors.map((r, i) => {
                    const c = JSON.parse(r.value);
                    return (
                      <span key={i} className="chip text-xs flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full border border-white/30" style={{ background: c.color }} />
                        <span className="w-3 h-3 rounded-full border border-white/30" style={{ background: c.stroke }} />
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Generated memes grid */}
      {!loading && generatedMemes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Sparkles className="w-5 h-5 text-orange-400" /> {generatedMemes.length} Unique Variants Generated
            </h2>
            <button onClick={regenerate} className="btn-ghost text-sm flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4" /> All new
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {generatedMemes.map((meme, memeIdx) => (
              <MemeCard
                key={meme.id}
                meme={meme}
                memeIdx={memeIdx}
                isSelected={selectedMemeIdx === memeIdx}
                isSwapping={swappingIdx === memeIdx}
                imagePool={imagePool}
                onSelect={() => setSelectedMemeIdx(memeIdx === selectedMemeIdx ? null : memeIdx)}
                onOpenEditor={() => openInEditor(meme)}
                onSwapImage={(url) => swapImage(memeIdx, url)}
                onToggleSwap={() => setSwappingIdx(swappingIdx === memeIdx ? null : memeIdx)}
                onCaptionSwap={(idx) => swapCaption(memeIdx, idx)}
                onUpdateTop={(t) => updateTopText(memeIdx, t)}
                onUpdateBottom={(t) => updateBottomText(memeIdx, t)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Template suggestions — Top matches, trending, classic, Tamil, recent */}
      {templateSuggestions && !loading && generatedMemes.length > 0 && (
        <div className="space-y-6">
          <div className="card !p-3 flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <Sparkles className="w-4 h-4 text-orange-400 flex-shrink-0" />
            <span>Click any template to <strong className="text-orange-400">swap</strong> it into the selected meme instantly — no regeneration needed. Or click <strong className="text-orange-400">Open</strong> to edit it as a new meme.</span>
          </div>
          {[
            { label: 'Top 20 Template Matches', icon: Sparkles, items: templateSuggestions.bestMatches },
            { label: 'Top 10 Trending Templates', icon: Flame, items: templateSuggestions.trending },
            { label: 'Top 10 Classic Templates', icon: Check, items: templateSuggestions.classic },
            { label: 'Top 10 Tamil Templates', icon: TrendingUp, items: templateSuggestions.tamil },
            { label: 'Recently Added', icon: Clock, items: templateSuggestions.recentlyAdded },
          ].filter(sec => sec.items.length > 0).map(section => {
            const Icon = section.icon;
            return (
              <div key={section.label}>
                <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Icon className="w-5 h-5 text-orange-400" /> {section.label}
                  <span className="text-xs font-normal" style={{ color: 'var(--text-secondary)' }}>({section.items.length})</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                  {section.items.map(t => (
                    <div key={t.id} className="card-hover !p-2 cursor-pointer group relative">
                      <div
                        className="aspect-square rounded-lg overflow-hidden bg-slate-800 mb-1"
                        onClick={() => {
                          if (selectedMemeIdx !== null) {
                            swapImage(selectedMemeIdx, t.image);
                            showToast(`Swapped "${t.name}" into meme ${selectedMemeIdx + 1}`, 'success');
                          } else {
                            showToast('Select a meme card first, then click a template to swap it in', 'info');
                          }
                        }}
                      >
                        <img src={t.image} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                        {t.trending && <span className="absolute top-1 right-1 px-1 py-0.5 rounded bg-orange-500 text-white text-[8px] font-bold">HOT</span>}
                      </div>
                      <p className="text-[10px] truncate" style={{ color: 'var(--text-primary)' }}>{t.name}</p>
                      <div className="flex gap-1 mt-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); openInEditor({ ...generatedMemes[0], imageUrl: t.image, thumb: t.image, id: crypto.randomUUID() }); }}
                          className="flex-1 text-[9px] py-1 rounded-md bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 transition-colors font-medium"
                        >
                          Open
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation();
                            if (selectedMemeIdx !== null) { swapImage(selectedMemeIdx, t.image); showToast(`Swapped into meme ${selectedMemeIdx + 1}`, 'success'); }
                            else { showToast('Select a meme first', 'info'); }
                          }}
                          className="flex-1 text-[9px] py-1 rounded-md bg-slate-700/40 hover:bg-slate-700/60 transition-colors font-medium"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Swap
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Image search pool viewer */}
      {imagePool.length > 0 && !loading && (
        <div>
          <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <ImageIcon className="w-5 h-5 text-orange-400" /> All matched images ({imagePool.length}) — click any to use
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-8 gap-2">
            {imagePool.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (selectedMemeIdx !== null) { swapImage(selectedMemeIdx, img.url); showToast('Image applied to selected meme', 'success'); }
                  else { showToast('Select a meme first (click on it)', 'info'); }
                }}
                className="aspect-square rounded-xl overflow-hidden hover:ring-2 hover:ring-orange-500 transition-all hover:scale-105"
                title={`Use for selected meme: ${img.label}`}
              >
                <img src={img.thumb} alt={img.label} className="w-full h-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
            Click a meme card first to select it, then click any image above to swap it in.
          </p>
        </div>
      )}
    </div>
  );
}

// ---- Meme Card Component ----
interface MemeCardProps {
  meme: GeneratedMeme;
  memeIdx: number;
  isSelected: boolean;
  isSwapping: boolean;
  imagePool: ImageResult[];
  onSelect: () => void;
  onOpenEditor: () => void;
  onSwapImage: (url: string) => void;
  onToggleSwap: () => void;
  onCaptionSwap: (idx: number) => void;
  onUpdateTop: (t: string) => void;
  onUpdateBottom: (t: string) => void;
}

function MemeCard({ meme, isSelected, isSwapping, imagePool, onSelect, onOpenEditor, onSwapImage, onToggleSwap, onCaptionSwap, onUpdateTop, onUpdateBottom }: MemeCardProps) {
  const [tab, setTab] = useState<'preview' | 'captions' | 'dialogues'>('preview');
  const textShadow = meme.layout.strokeWidth > 0
    ? `${meme.layout.strokeWidth}px ${meme.layout.strokeWidth}px 0 ${meme.layout.strokeColor}, -${meme.layout.strokeWidth}px -${meme.layout.strokeWidth}px 0 ${meme.layout.strokeColor}, ${meme.layout.strokeWidth}px -${meme.layout.strokeWidth}px 0 ${meme.layout.strokeColor}, -${meme.layout.strokeWidth}px ${meme.layout.strokeWidth}px 0 ${meme.layout.strokeColor}`
    : meme.layout.shadow ? '2px 2px 4px rgba(0,0,0,0.8)' : 'none';

  const textStyle: React.CSSProperties = {
    fontFamily: meme.layout.fontFamily,
    fontSize: `${meme.layout.fontSize}px`,
    fontWeight: 700,
    textTransform: meme.layout.uppercase ? 'uppercase' : 'none',
    color: meme.layout.gradient ? 'transparent' : meme.layout.color,
    textShadow,
    ...(meme.layout.gradient ? { background: `linear-gradient(90deg, ${meme.layout.gradientFrom}, ${meme.layout.gradientTo})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {}),
    lineHeight: 1.1,
    wordBreak: 'break-word',
  };

  return (
    <div
      className={`rounded-2xl overflow-hidden glass transition-all duration-200 ${isSelected ? 'ring-2 ring-orange-500 shadow-xl shadow-orange-500/20' : 'hover:ring-1 hover:ring-orange-500/40'}`}
      onClick={onSelect}
    >
      {/* Meme preview */}
      <div className="relative" style={{ aspectRatio: '1/1' }}>
        <img src={meme.thumb} alt="meme" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none">
          <p className="text-center" style={{ ...textStyle, fontSize: `${Math.round(meme.layout.fontSize * 0.48)}px` }}>{meme.topText}</p>
          <p className="text-center" style={{ ...textStyle, fontSize: `${Math.round(meme.layout.fontSize * 0.48)}px` }}>{meme.bottomText}</p>
        </div>
        {/* Stickers overlay */}
        {meme.stickers.length > 0 && (
          <div className="absolute top-2 left-2 flex gap-1 text-2xl pointer-events-none">
            {meme.stickers.map((s, si) => <span key={si}>{s}</span>)}
          </div>
        )}
        {isSelected && <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center"><Check className="w-3.5 h-3.5 text-white" /></div>}
        <div className="absolute top-10 right-2 px-1.5 py-0.5 rounded-md text-[9px] font-medium flex items-center gap-0.5" style={{ background: 'rgba(34,197,94,0.85)', color: 'white' }}>
          <Check className="w-2.5 h-2.5" /> Clean
        </div>
        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-medium" style={{ background: 'rgba(0,0,0,0.6)', color: 'white' }}>{meme.layout.name}</div>
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-medium capitalize" style={{ background: 'rgba(249,115,22,0.8)', color: 'white' }}>{meme.category}</div>
      </div>

      {/* Card tabs */}
      <div className="border-t" style={{ borderColor: 'var(--border-color)' }}>
        <div className="flex">
          {(['preview', 'captions', 'dialogues'] as const).map(t => (
            <button
              key={t}
              onClick={e => { e.stopPropagation(); setTab(t); }}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${tab === t ? 'text-orange-400 border-b-2 border-orange-500' : ''}`}
              style={{ color: tab === t ? undefined : 'var(--text-secondary)' }}
            >
              {t === 'preview' ? 'Edit' : t === 'captions' ? 'Captions' : 'Dialogue'}
            </button>
          ))}
        </div>

        <div className="p-3 space-y-2" onClick={e => e.stopPropagation()}>
          {tab === 'preview' && (
            <>
              <input value={meme.topText} onChange={e => onUpdateTop(e.target.value)} className="input-field !py-1.5 text-xs" placeholder="Top text" />
              <input value={meme.bottomText} onChange={e => onUpdateBottom(e.target.value)} className="input-field !py-1.5 text-xs" placeholder="Bottom text" />
              <div className="flex gap-2 pt-1">
                <button onClick={onOpenEditor} className="btn-primary flex-1 !py-2 text-xs flex items-center justify-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5" /> Open in Editor
                </button>
                <button onClick={onToggleSwap} className={`btn-secondary !py-2 text-xs flex items-center gap-1.5 ${isSwapping ? '!border-orange-500 !text-orange-400' : ''}`} title="Swap image">
                  <Shuffle className="w-3.5 h-3.5" /> Swap
                </button>
              </div>
              {isSwapping && (
                <div className="mt-2 grid grid-cols-4 gap-1 max-h-48 overflow-y-auto">
                  {imagePool.slice(0, 16).map((img, i) => (
                    <button key={i} onClick={() => onSwapImage(img.url)} className="aspect-square rounded-lg overflow-hidden hover:ring-2 hover:ring-orange-500 transition-all">
                      <img src={img.thumb} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'captions' && (
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {meme.captions.map((cap, ci) => (
                <div key={ci} className="flex items-start gap-2">
                  <p className="text-xs flex-1 leading-relaxed" style={{ color: 'var(--text-primary)' }}>{cap}</p>
                  <button onClick={() => onCaptionSwap(ci)} className="btn-ghost !p-1 flex-shrink-0" title="Use this caption">
                    <ChevronRight className="w-3 h-3 text-orange-400" />
                  </button>
                  <button onClick={() => navigator.clipboard.writeText(cap)} className="btn-ghost !p-1 flex-shrink-0" title="Copy">
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'dialogues' && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {meme.dialogues.map((dlg, di) => (
                <div key={di} className="rounded-lg p-2 text-xs font-mono whitespace-pre-wrap" style={{ background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)' }}>
                  {dlg}
                  <button onClick={() => navigator.clipboard.writeText(dlg)} className="block mt-1 btn-ghost !p-0.5 text-[10px] flex items-center gap-0.5 opacity-70">
                    <Copy className="w-2.5 h-2.5" /> copy
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Standalone AI Caption Generator (enhanced) ----
export function AICaptionGenerator() {
  const { settings, addCaption, captions, deleteCaption, toggleCaptionFavorite, showToast } = useApp();
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState<CaptionStyle>(settings.defaultStyle);
  const [lang, setLang] = useState<Language>(settings.language);
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const generate = () => {
    if (!topic.trim()) { showToast('Enter a topic first', 'error'); return; }
    clearCaptionHistory();
    setLoading(true);
    setTimeout(() => { setResults(generateCaptions(topic, style, lang, 12)); setLoading(false); showToast('12 captions generated', 'success'); }, 400);
  };

  const regenerate = () => {
    if (!topic.trim()) return;
    clearCaptionHistory();
    setResults(generateCaptions(topic, style, lang, 12));
    showToast('Regenerated', 'success');
  };

  const save = (text: string) => { addCaption({ id: crypto.randomUUID(), text, style, language: lang, createdAt: new Date().toISOString(), favorite: false }); showToast('Caption saved', 'success'); };

  return (
    <div className="space-y-6 fade-in-up">
      <div>
        <h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <MessageSquare className="w-7 h-7 text-orange-400" /> AI Caption Generator
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>12 styles, 11 languages, 12+ captions per generate — fully offline. Infinite regeneration.</p>
      </div>
      <div className="card space-y-4">
        <div><label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>TOPIC</label><input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && generate()} placeholder="Describe your meme situation..." className="input-field" /></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>STYLE ({CAPTION_STYLES.length})</label>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {CAPTION_STYLES.map(s => <button key={s.id} onClick={() => setStyle(s.id)} className={`chip text-xs ${style === s.id ? 'active' : ''}`}><StyleIcon name={s.icon} className="w-3 h-3" /> {s.label}</button>)}
            </div>
          </div>
          <div><label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>LANGUAGE</label><select value={lang} onChange={e => setLang(e.target.value as Language)} className="input-field py-2.5">{LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label} ({l.native})</option>)}</select></div>
        </div>
        <div className="flex gap-3">
          <button onClick={generate} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">{loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Wand2 className="w-5 h-5" /> Generate 12 Captions</>}</button>
          {results.length > 0 && <button onClick={regenerate} className="btn-secondary flex items-center gap-1.5 px-4"><RefreshCw className="w-4 h-4" /> Regenerate</button>}
        </div>
      </div>

      {loading && <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 rounded-xl shimmer" />)}</div>}
      {!loading && results.length > 0 && (
        <div className="space-y-2 stagger">
          {results.map((text, i) => (
            <div key={i} className="card !p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap mb-3" style={{ color: 'var(--text-primary)' }}>{text}</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => { navigator.clipboard.writeText(text); showToast('Copied', 'success'); }} className="btn-ghost text-xs flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> Copy</button>
                <button onClick={() => save(text)} className="btn-ghost text-xs flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Save</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {captions.length > 0 && (
        <div>
          <h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Saved Captions</h2>
          <div className="space-y-2">
            {captions.slice(0, 6).map(c => (
              <div key={c.id} className="card !p-3 flex items-start gap-3">
                <p className="text-sm flex-1 whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>{c.text}</p>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => { navigator.clipboard.writeText(c.text); showToast('Copied', 'success'); }} className="btn-ghost"><Copy className="w-4 h-4" /></button>
                  <button onClick={() => toggleCaptionFavorite(c.id)} className="btn-ghost"><MessageSquare className={`w-4 h-4 ${c.favorite ? 'text-amber-400' : ''}`} /></button>
                  <button onClick={() => { deleteCaption(c.id); }} className="btn-ghost"><X className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Standalone AI Dialogue Generator (enhanced) ----
export function AIDialogueGenerator() {
  const { showToast } = useApp();
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('funny');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const generate = () => {
    if (!topic.trim()) { showToast('Enter a topic first', 'error'); return; }
    setLoading(true);
    setTimeout(() => { setResults(generateDialogue(topic, type, 6)); setLoading(false); showToast('Dialogues generated', 'success'); }, 400);
  };

  return (
    <div className="space-y-6 fade-in-up">
      <div>
        <h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <MessagesSquare className="w-7 h-7 text-orange-400" /> AI Dialogue Generator
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>12 dialogue types — movie, Tamil, office, WhatsApp, gaming, anime, and more.</p>
      </div>
      <div className="card space-y-4">
        <div><label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>TOPIC</label><input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === 'Enter' && generate()} placeholder="What is the dialogue about?" className="input-field" /></div>
        <div>
          <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>DIALOGUE TYPE ({DIALOGUE_TYPE_OPTIONS.length})</label>
          <div className="flex flex-wrap gap-2">
            {DIALOGUE_TYPE_OPTIONS.map(t => <button key={t.id} onClick={() => setType(t.id)} className={`chip text-xs ${type === t.id ? 'active' : ''}`}>{t.label}</button>)}
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Wand2 className="w-5 h-5" /> Generate Dialogues</>}
        </button>
      </div>
      {loading && <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-xl shimmer" />)}</div>}
      {!loading && results.length > 0 && (
        <div className="space-y-3 stagger">
          {results.map((text, i) => (
            <div key={i} className="card !p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap mb-3 font-mono" style={{ color: 'var(--text-primary)' }}>{text}</p>
              <button onClick={() => { navigator.clipboard.writeText(text); showToast('Copied', 'success'); }} className="btn-ghost text-xs flex items-center gap-1"><Copy className="w-3.5 h-3.5" /> Copy</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Legacy AI Meme Generator (kept for backward compat, now redirects) ----
export function AIMemeGenerator() {
  const { setView } = useApp();
  // Redirect to the smart studio
  return (
    <div className="flex flex-col items-center justify-center py-24 fade-in-up">
      <Sparkles className="w-16 h-16 text-orange-400 mb-6" />
      <h2 className="text-2xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>AI Meme Generator has been upgraded</h2>
      <p className="text-lg mb-6 text-center max-w-md" style={{ color: 'var(--text-secondary)' }}>The new Smart AI Meme Studio understands your intent and generates 5 completely unique variants.</p>
      <button onClick={() => setView('smart-studio')} className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
        <Wand2 className="w-6 h-6" /> Open Smart AI Studio <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}
