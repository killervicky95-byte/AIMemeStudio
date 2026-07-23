import { useState } from 'react';
import {
  History as HistoryIcon, FolderOpen, Star, Trash2, Copy, Eye, Save,
  User, Settings as SettingsIcon, Sun, Moon, Type, Globe, Wand2,
  Palette, Contrast, Bell, HelpCircle, Keyboard, Info, Heart,
  Zap, Shield, Layers, Image as ImageIcon, Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FONT_OPTIONS, LANGUAGES, CAPTION_STYLES, CANVAS_PRESETS } from '../types';
import type { CanvasFormat, CaptionStyle, Language } from '../types';

export function History() {
  const { history, loadProject, clearHistory, searchQuery, showToast } = useApp();
  const filtered = history.filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  return (
    <div className="space-y-6 fade-in-up">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><HistoryIcon className="w-7 h-7 text-orange-400" /> Meme History</h1><p style={{ color: 'var(--text-secondary)' }}>{history.length} memes created.</p></div>{history.length > 0 && <button onClick={() => { clearHistory(); showToast('History cleared', 'info'); }} className="btn-secondary text-sm flex items-center gap-1.5"><Trash2 className="w-4 h-4" /> Clear all</button>}</div>
      {filtered.length === 0 ? <div className="card text-center py-16"><HistoryIcon className="w-12 h-12 mx-auto mb-4 opacity-30" style={{ color: 'var(--text-secondary)' }} /><p className="font-medium" style={{ color: 'var(--text-primary)' }}>{searchQuery ? 'No matches' : 'No history yet'}</p><p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Created memes will appear here.</p></div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger">{filtered.map(p => (
          <div key={p.id} className="card-hover !p-3" onClick={() => loadProject(p)}>
            <div className="aspect-square rounded-lg bg-slate-800 mb-2 overflow-hidden flex items-center justify-center text-3xl">{p.thumbnail ? <img src={p.thumbnail} alt={p.name} className="w-full h-full object-cover" /> : '🖼️'}</div>
            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{new Date(p.updatedAt).toLocaleDateString()} · {p.layers.length} layers</p>
          </div>
        ))}</div>
      )}
    </div>
  );
}

export function Projects() {
  const { projects, loadProject, deleteProject, duplicateProject, toggleFavorite, searchQuery, showToast } = useApp();
  const filtered = projects.filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  return (
    <div className="space-y-6 fade-in-up">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><FolderOpen className="w-7 h-7 text-orange-400" /> Saved Projects</h1><p style={{ color: 'var(--text-secondary)' }}>{projects.length} saved projects.</p></div>
      {filtered.length === 0 ? <div className="card text-center py-16"><FolderOpen className="w-12 h-12 mx-auto mb-4 opacity-30" style={{ color: 'var(--text-secondary)' }} /><p className="font-medium" style={{ color: 'var(--text-primary)' }}>{searchQuery ? 'No matches' : 'No saved projects'}</p><p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Create and save memes to see them here.</p></div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger">{filtered.map(p => (
          <div key={p.id} className="card !p-3 group">
            <div className="aspect-square rounded-lg bg-slate-800 mb-2 overflow-hidden flex items-center justify-center text-3xl cursor-pointer" onClick={() => loadProject(p)}>{p.thumbnail ? <img src={p.thumbnail} alt={p.name} className="w-full h-full object-cover" /> : '🖼️'}</div>
            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
            <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>{new Date(p.updatedAt).toLocaleDateString()}</p>
            <div className="flex gap-1">
              <button onClick={() => loadProject(p)} className="btn-ghost !p-1.5" title="Open"><Eye className="w-3.5 h-3.5" /></button>
              <button onClick={() => toggleFavorite(p.id)} className="btn-ghost !p-1.5" title="Favorite"><Star className={`w-3.5 h-3.5 ${p.favorite ? 'text-amber-400 fill-amber-400' : ''}`} /></button>
              <button onClick={() => { duplicateProject(p.id); showToast('Duplicated', 'success'); }} className="btn-ghost !p-1.5" title="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
              <button onClick={() => { deleteProject(p.id); showToast('Deleted', 'info'); }} className="btn-ghost !p-1.5" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}</div>
      )}
    </div>
  );
}

export function Profile() {
  const { profile, updateProfile, projects, history, captions, showToast } = useApp();
  return (
    <div className="space-y-6 fade-in-up max-w-2xl">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><User className="w-7 h-7 text-orange-400" /> User Profile</h1><p style={{ color: 'var(--text-secondary)' }}>Your creator stats and profile.</p></div>
      <div className="card text-center py-8"><div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">{profile.avatar}</div><h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{profile.name}</h2><p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{profile.bio}</p></div>
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center"><div className="text-2xl font-bold gradient-text">{projects.length}</div><div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Projects</div></div>
        <div className="card text-center"><div className="text-2xl font-bold gradient-text">{history.length}</div><div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Memes</div></div>
        <div className="card text-center"><div className="text-2xl font-bold gradient-text">{captions.length}</div><div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Captions</div></div>
      </div>
      <div className="card space-y-4">
        <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Edit Profile</h2>
        <div><label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>NAME</label><input value={profile.name} onChange={e => updateProfile({ name: e.target.value })} className="input-field py-2.5" /></div>
        <div><label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>BIO</label><textarea value={profile.bio} onChange={e => updateProfile({ bio: e.target.value })} className="input-field min-h-[80px] resize-y" /></div>
        <button onClick={() => showToast('Profile saved', 'success')} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" /> Save Profile</button>
      </div>
    </div>
  );
}

export function Settings() {
  const { settings, updateSettings, setTheme, toggleTheme } = useApp();
  return (
    <div className="space-y-6 fade-in-up max-w-3xl">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><SettingsIcon className="w-7 h-7 text-orange-400" /> Settings</h1><p style={{ color: 'var(--text-secondary)' }}>Customize your experience. All saved locally.</p></div>
      <div className="card space-y-5">
        <h2 className="font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Palette className="w-5 h-5 text-orange-400" /> Appearance</h2>
        <div><label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>Theme</label><div className="flex gap-3"><button onClick={() => setTheme('light')} className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center gap-2 ${settings.theme === 'light' ? 'border-orange-500 bg-orange-500/10' : 'border-slate-700/40'}`}><Sun className="w-5 h-5" /> Light</button><button onClick={() => setTheme('dark')} className={`flex-1 p-4 rounded-xl border-2 flex items-center justify-center gap-2 ${settings.theme === 'dark' ? 'border-orange-500 bg-orange-500/10' : 'border-slate-700/40'}`}><Moon className="w-5 h-5" /> Dark</button><button onClick={toggleTheme} className="btn-secondary text-sm">Toggle (T)</button></div></div>
        <div className="flex items-center justify-between"><label className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Contrast className="w-4 h-4" /> High Contrast</label><button onClick={() => updateSettings({ highContrast: !settings.highContrast })} className={`w-12 h-7 rounded-full transition-colors relative ${settings.highContrast ? 'bg-orange-500' : 'bg-slate-700'}`} role="switch" aria-checked={settings.highContrast}><span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${settings.highContrast ? 'translate-x-6' : 'translate-x-1'}`} /></button></div>
        <div><label className="text-sm font-medium mb-2 block flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Type className="w-4 h-4" /> Font Size</label><div className="flex gap-2">{(['small', 'medium', 'large'] as const).map(s => <button key={s} onClick={() => updateSettings({ fontSize: s })} className={`chip capitalize ${settings.fontSize === s ? 'active' : ''}`}>{s}</button>)}</div></div>
      </div>
      <div className="card space-y-5">
        <h2 className="font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Wand2 className="w-5 h-5 text-orange-400" /> Defaults</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>Default Canvas</label><select value={settings.canvasSize} onChange={e => updateSettings({ canvasSize: e.target.value as CanvasFormat })} className="input-field py-2.5">{Object.entries(CANVAS_PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
          <div><label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>Default Font</label><select value={settings.defaultFont} onChange={e => updateSettings({ defaultFont: e.target.value })} className="input-field py-2.5">{FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
          <div><label className="text-sm font-medium mb-2 block flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Globe className="w-4 h-4" /> Language</label><select value={settings.language} onChange={e => updateSettings({ language: e.target.value as Language })} className="input-field py-2.5">{LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.label} ({l.native})</option>)}</select></div>
          <div><label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>Default Caption Style</label><select value={settings.defaultStyle} onChange={e => updateSettings({ defaultStyle: e.target.value as CaptionStyle })} className="input-field py-2.5">{CAPTION_STYLES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div>
        </div>
        <div><label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>Export Quality</label><div className="flex gap-2">{(['standard', 'high', 'ultra', '4k'] as const).map(q => <button key={q} onClick={() => updateSettings({ exportQuality: q })} className={`chip uppercase text-xs ${settings.exportQuality === q ? 'active' : ''}`}>{q === '4k' ? '4K' : q}</button>)}</div></div>
      </div>
      <div className="card space-y-4"><h2 className="font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Bell className="w-5 h-5 text-orange-400" /> Behavior</h2><div className="flex items-center justify-between"><label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Auto-save projects</label><button onClick={() => updateSettings({ autoSave: !settings.autoSave })} className={`w-12 h-7 rounded-full transition-colors relative ${settings.autoSave ? 'bg-orange-500' : 'bg-slate-700'}`} role="switch" aria-checked={settings.autoSave}><span className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${settings.autoSave ? 'translate-x-6' : 'translate-x-1'}`} /></button></div></div>
      <div className="card flex items-center gap-3"><Check className="w-5 h-5 text-emerald-400" /><p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Settings save automatically.</p></div>
    </div>
  );
}

const SHORTCUTS = [
  { keys: '/', desc: 'Focus search bar' }, { keys: 'T', desc: 'Toggle light/dark theme' },
  { keys: 'Ctrl+Z', desc: 'Undo (in editor)' }, { keys: 'Ctrl+Y', desc: 'Redo (in editor)' },
  { keys: 'Delete', desc: 'Delete selected layer' }, { keys: 'G then H', desc: 'Go to Home' },
  { keys: 'G then E', desc: 'Open Editor' }, { keys: 'G then M', desc: 'AI Meme Generator' },
  { keys: 'G then C', desc: 'AI Caption Generator' }, { keys: 'G then T', desc: 'Templates' },
  { keys: 'G then S', desc: 'Stickers' }, { keys: 'G then P', desc: 'Saved Projects' },
];
const FAQS = [
  { q: 'Is this really free?', a: 'Yes. MemeMind AI Studio is 100% free with no paid APIs, no subscriptions, and no sign-up. Everything runs in your browser.' },
  { q: 'Does it work offline?', a: 'Yes. Once loaded, the app works offline. All data is stored in your browser local storage.' },
  { q: 'How does the AI work?', a: 'The AI caption engine is a rule-based system that runs entirely client-side — no external API calls. It supports 12 styles and 11 languages.' },
  { q: 'Can I upload my own images?', a: 'Yes. You can upload custom images (up to 10MB) directly in the editor.' },
  { q: 'What export formats are supported?', a: 'PNG, JPEG, WEBP, PDF, and SVG. PNG supports transparent backgrounds. Quality goes up to 4K.' },
];

export function Help() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="space-y-6 fade-in-up max-w-3xl">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><HelpCircle className="w-7 h-7 text-orange-400" /> Help Center</h1><p style={{ color: 'var(--text-secondary)' }}>Shortcuts, FAQs, and accessibility info.</p></div>
      <div className="card"><h2 className="font-semibold flex items-center gap-2 mb-4" style={{ color: 'var(--text-primary)' }}><Keyboard className="w-5 h-5 text-orange-400" /> Keyboard Shortcuts</h2><div className="grid sm:grid-cols-2 gap-2">{SHORTCUTS.map(s => <div key={s.keys} className="flex items-center justify-between p-2.5 rounded-lg bg-black/20"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.desc}</span><kbd className="px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs font-mono text-orange-400">{s.keys}</kbd></div>)}</div></div>
      <div className="card"><h2 className="font-semibold flex items-center gap-2 mb-4" style={{ color: 'var(--text-primary)' }}><HelpCircle className="w-5 h-5 text-orange-400" /> FAQ</h2><div className="space-y-2">{FAQS.map((f, i) => (<div key={i} className="rounded-lg bg-black/20 overflow-hidden"><button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-3 text-left"><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{f.q}</span><span className="text-orange-400 text-lg">{openFaq === i ? '−' : '+'}</span></button>{openFaq === i && <p className="px-3 pb-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{f.a}</p>}</div>))}</div></div>
      <div className="card"><h2 className="font-semibold flex items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}><Shield className="w-5 h-5 text-orange-400" /> Accessibility</h2><ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}><li className="flex items-start gap-2"><Zap className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" /> Full keyboard navigation</li><li className="flex items-start gap-2"><Zap className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" /> Screen-reader friendly with ARIA labels</li><li className="flex items-start gap-2"><Zap className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" /> High-contrast mode in Settings</li><li className="flex items-start gap-2"><Zap className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" /> Adjustable font size</li></ul></div>
    </div>
  );
}

export function About() {
  const features = [{ icon: Layers, title: 'Pro Layer System', desc: 'Unlimited layers, blend modes, lock, hide' }, { icon: Wand2, title: 'AI Caption Engine', desc: '12 styles, 11 languages, fully offline' }, { icon: ImageIcon, title: '1300+ Templates', desc: 'Across 46+ categories' }, { icon: Zap, title: 'Instant Export', desc: 'PNG, JPEG, WEBP, PDF, SVG up to 4K' }];
  return (
    <div className="space-y-6 fade-in-up max-w-3xl">
      <div><h1 className="text-3xl font-bold mb-1 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><Info className="w-7 h-7 text-orange-400" /> About</h1><p style={{ color: 'var(--text-secondary)' }}>The free, offline AI meme studio.</p></div>
      <div className="card text-center py-10 relative overflow-hidden"><div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-pink-500/10" /><div className="relative"><div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30"><Wand2 className="w-8 h-8 text-white" /></div><h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>MemeMind AI Studio</h2><p className="max-w-xl mx-auto text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>A complete, production-quality AI-powered meme creation studio that works 100% free and offline. Built with React, TypeScript, HTML5 Canvas, and a rule-based AI engine — no paid APIs, no subscriptions.</p></div></div>
      <div className="grid sm:grid-cols-2 gap-4 stagger">{features.map(f => { const Icon = f.icon; return (<div key={f.title} className="card flex items-center gap-3"><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0"><Icon className="w-5 h-5 text-orange-400" /></div><div><h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{f.title}</h3><p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p></div></div>); })}</div>
      <div className="card"><h2 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Tech Stack</h2><div className="flex flex-wrap gap-2">{['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'HTML5 Canvas', 'Lucide Icons', 'Local Storage'].map(t => <span key={t} className="chip">{t}</span>)}</div></div>
      <div className="card flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>Built with <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> for meme creators · Open source · Free forever</div>
    </div>
  );
}
