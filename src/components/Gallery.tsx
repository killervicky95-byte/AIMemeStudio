import { useState, useMemo, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { TEMPLATES, STICKERS } from '../lib/data';
import { TEMPLATE_CATEGORIES, STICKER_CATEGORIES, DEFAULT_TEXT_STYLE, FONT_OPTIONS } from '../types';
import { TrendingUp, Sticker, Upload, Type, Flame, Clock, Sparkles, Loader2, Search } from 'lucide-react';
import type { MemeProject, Template } from '../types';
import {
  getTemplateSuggestions,
  getTemplatesByCategory,
  getTrendingTemplates,
  incrementTemplatePopularity,
} from '../lib/templateEngine';
import type { TemplateSuggestion } from '../lib/templateEngine';

// Shared: build a MemeProject from a template and open it in the editor
function useTemplate() {
  const { setCurrentProject, setView, showToast } = useApp();
  return useCallback((t: Template) => {
    incrementTemplatePopularity(t.id).catch(() => {});
    const p: MemeProject = {
      id: crypto.randomUUID(), name: t.name, format: 'custom',
      canvasWidth: t.width, canvasHeight: t.height, background: '#ffffff',
      layers: [
        { id: crypto.randomUUID(), type: 'image', name: 'BG', visible: true, locked: false, x: 0, y: 0, width: t.width, height: t.height, rotation: 0, opacity: 1, blendMode: 'normal', src: t.image, filter: 'none', flipH: false, flipV: false, brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0 },
        ...(t.topText ? [{ id: crypto.randomUUID(), type: 'text' as const, name: 'Top', visible: true, locked: false, x: t.width * 0.1, y: 20, width: t.width * 0.8, height: 80, rotation: 0, opacity: 1, blendMode: 'normal' as const, text: t.topText, textStyle: { ...DEFAULT_TEXT_STYLE } }] : []),
        ...(t.bottomText ? [{ id: crypto.randomUUID(), type: 'text' as const, name: 'Bottom', visible: true, locked: false, x: t.width * 0.1, y: t.height - 100, width: t.width * 0.8, height: 80, rotation: 0, opacity: 1, blendMode: 'normal' as const, text: t.bottomText, textStyle: { ...DEFAULT_TEXT_STYLE } }] : []),
      ],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), favorite: false,
    };
    setCurrentProject(p); setView('editor');
    showToast(`Opened "${t.name}"`, 'success');
  }, [setCurrentProject, setView, showToast]);
}

// Template card with hover preview
function TemplateCard({ t, onUse }: { t: Template; onUse: (t: Template) => void }) {
  return (
    <div onClick={() => onUse(t)} className="card-hover !p-2 group cursor-pointer">
      <div className="aspect-square rounded-lg overflow-hidden bg-slate-800 mb-2 relative">
        <img src={t.image} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
        {t.trending && <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-orange-500 text-white text-[10px] font-bold flex items-center gap-0.5"><Flame className="w-2.5 h-2.5" />HOT</span>}
        {t.viral && <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-bold">VIRAL</span>}
      </div>
      <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{t.name}</p>
      <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{t.category}</p>
    </div>
  );
}

// Template row section
function TemplateSection({ title, icon: Icon, templates, onUse, loading }: {
  title: string; icon: any; templates: Template[]; onUse: (t: Template) => void; loading?: boolean;
}) {
  if (loading) {
    return (
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Icon className="w-5 h-5 text-orange-400" /> {title}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-square rounded-lg shimmer" />)}
        </div>
      </div>
    );
  }
  if (templates.length === 0) return null;
  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <Icon className="w-5 h-5 text-orange-400" /> {title}
        <span className="text-xs font-normal" style={{ color: 'var(--text-secondary)' }}>({templates.length})</span>
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3 stagger">
        {templates.map(t => <TemplateCard key={t.id} t={t} onUse={onUse} />)}
      </div>
    </div>
  );
}

export function Templates() {
  const { searchQuery, setView, setCurrentProject, showToast } = useApp();
  const [cat, setCat] = useState('All');
  const [suggestions, setSuggestions] = useState<TemplateSuggestion | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [categoryTemplates, setCategoryTemplates] = useState<Template[]>([]);
  const [loadingCategory, setLoadingCategory] = useState(false);

  const useTmpl = useTemplate();

  const fileRef = useState(() => { const el = document.createElement('input'); el.type = 'file'; el.accept = 'image/*'; el.onchange = (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const p: MemeProject = { id: crypto.randomUUID(), name: f.name.replace(/\.[^.]+$/, ''), format: 'custom', canvasWidth: 1080, canvasHeight: 1080, background: '#ffffff', layers: [{ id: crypto.randomUUID(), type: 'image', name: 'BG', visible: true, locked: false, x: 0, y: 0, width: 1080, height: 1080, rotation: 0, opacity: 1, blendMode: 'normal', src: r.result as string, filter: 'none', flipH: false, flipV: false, brightness: 100, contrast: 100, saturation: 100, blur: 0, hue: 0 }], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), favorite: false }; setCurrentProject(p); setView('editor'); showToast('Custom template loaded', 'success'); }; r.readAsDataURL(f); }; return el; })[0];

  // Load suggestions on mount and when search changes
  useEffect(() => {
    setLoadingSuggestions(true);
    getTemplateSuggestions(searchQuery || 'trending').then(s => {
      setSuggestions(s);
      setLoadingSuggestions(false);
    }).catch(() => setLoadingSuggestions(false));
  }, [searchQuery]);

  // Load category templates when category changes
  useEffect(() => {
    if (cat === 'All') { setCategoryTemplates([]); return; }
    setLoadingCategory(true);
    getTemplatesByCategory(cat, 60).then(t => {
      setCategoryTemplates(t);
      setLoadingCategory(false);
    }).catch(() => setLoadingCategory(false));
  }, [cat]);

  // If searching, show suggestions only
  const isSearching = !!searchQuery;

  return (
    <div className="space-y-8 fade-in-up pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Template Gallery</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{TEMPLATES.length}+ templates across {TEMPLATE_CATEGORIES.length - 1} categories. Fresh templates rotated hourly.</p>
        </div>
        <button onClick={() => fileRef.click()} className="btn-secondary text-sm flex items-center gap-1.5"><Upload className="w-4 h-4" /> Upload Custom</button>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATE_CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} className={`chip text-xs ${cat === c ? 'active' : ''}`}>{c}</button>
        ))}
      </div>

      {/* Suggestion groups (shown when "All" or searching) */}
      {cat === 'All' && (
        <div className="space-y-8">
          {isSearching && (
            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Search className="w-4 h-4" /> Showing results for "{searchQuery}"
            </div>
          )}
          <TemplateSection title="Top 20 Best Matches" icon={Sparkles} templates={suggestions?.bestMatches || []} onUse={useTmpl} loading={loadingSuggestions} />
          <TemplateSection title="Top 10 Trending Now" icon={Flame} templates={suggestions?.trending || []} onUse={useTmpl} loading={loadingSuggestions} />
          <TemplateSection title="Top 10 Classic Templates" icon={Type} templates={suggestions?.classic || []} onUse={useTmpl} loading={loadingSuggestions} />
          <TemplateSection title="Top 10 Tamil Meme Templates" icon={TrendingUp} templates={suggestions?.tamil || []} onUse={useTmpl} loading={loadingSuggestions} />
          <TemplateSection title="Recently Added" icon={Clock} templates={suggestions?.recentlyAdded || []} onUse={useTmpl} loading={loadingSuggestions} />
        </div>
      )}

      {/* Category-specific grid */}
      {cat !== 'All' && (
        <div>
          {loadingCategory ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {Array.from({ length: 12 }).map((_, i) => <div key={i} className="aspect-square rounded-lg shimmer" />)}
            </div>
          ) : categoryTemplates.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 stagger">
              {categoryTemplates.map(t => <TemplateCard key={t.id} t={t} onUse={useTmpl} />)}
            </div>
          ) : (
            <p className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>No templates found in this category.</p>
          )}
        </div>
      )}
    </div>
  );
}

export function Trending() {
  const [trending, setTrending] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState<string | null>(null);
  const useTmpl = useTemplate();

  useEffect(() => {
    setLoading(true);
    getTrendingTemplates(50).then(t => {
      setTrending(t);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Platform filter
  const filtered = useMemo(() => {
    if (!platform) return trending;
    return trending.filter(t => t.platform === platform);
  }, [trending, platform]);

  const platforms = [
    { id: null, label: 'All' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'reddit', label: 'Reddit' },
    { id: 'twitter', label: 'X (Twitter)' },
    { id: 'whatsapp', label: 'WhatsApp' },
  ];

  return (
    <div className="space-y-6 fade-in-up pb-12">
      <div>
        <h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <TrendingUp className="w-7 h-7 text-orange-400" /> Trending Templates
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>The hottest meme templates right now. Rotated hourly for freshness.</p>
      </div>

      {/* Platform filter */}
      <div className="flex flex-wrap gap-2">
        {platforms.map(p => (
          <button key={p.label} onClick={() => setPlatform(p.id)} className={`chip text-xs ${platform === p.id ? 'active' : ''}`}>
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-secondary)' }}>
          <Loader2 className="w-5 h-5 animate-spin text-orange-400" /> Loading trending templates...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 stagger">
          {filtered.map(t => <TemplateCard key={t.id} t={t} onUse={useTmpl} />)}
        </div>
      )}
      {!loading && filtered.length === 0 && (
        <p className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>No trending templates found for this platform.</p>
      )}
    </div>
  );
}

export function Stickers() {
  const { searchQuery, showToast } = useApp();
  const [cat, setCat] = useState('All');
  const filtered = useMemo(() => { let l = STICKERS; if (cat !== 'All') l = l.filter(s => s.category === cat); if (searchQuery) l = l.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.category.toLowerCase().includes(searchQuery.toLowerCase())); return l; }, [cat, searchQuery]);
  const copy = (emoji: string) => { navigator.clipboard.writeText(emoji); showToast(`Copied ${emoji}`, 'success'); };
  return (
    <div className="space-y-6 fade-in-up">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Sticker className="w-7 h-7 text-orange-400" /> Sticker & Emoji Library</h1><p style={{ color: 'var(--text-secondary)' }}>{STICKERS.length}+ stickers and emojis. Click to copy.</p></div>
      <div className="flex flex-wrap gap-2">{STICKER_CATEGORIES.map(c => <button key={c} onClick={() => setCat(c)} className={`chip text-xs ${cat === c ? 'active' : ''}`}>{c}</button>)}</div>
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2 stagger">{filtered.map(s => <button key={s.id} onClick={() => copy(s.emoji)} className="aspect-square rounded-xl border border-slate-700/40 hover:border-orange-500 hover:bg-orange-500/10 flex items-center justify-center text-3xl transition-all hover:scale-110">{s.emoji}</button>)}</div>
      {filtered.length === 0 && <p className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>No stickers found.</p>}
    </div>
  );
}

export function Fonts() {
  const { searchQuery, showToast } = useApp();
  const filtered = FONT_OPTIONS.filter(f => !searchQuery || f.toLowerCase().includes(searchQuery.toLowerCase()));
  const copy = (font: string) => { navigator.clipboard.writeText(font); showToast(`Copied ${font}`, 'success'); };
  return (
    <div className="space-y-6 fade-in-up">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Type className="w-7 h-7 text-orange-400" /> Fonts Library</h1><p style={{ color: 'var(--text-secondary)' }}>{FONT_OPTIONS.length} fonts available. Click to copy font name.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger">{filtered.map(f => (
        <div key={f} onClick={() => copy(f)} className="card-hover !p-4"><p className="text-2xl mb-2" style={{ fontFamily: f, color: 'var(--text-primary)' }}>The quick brown fox</p><p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{f}</p><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Click to copy</p></div>
      ))}</div>
    </div>
  );
}
