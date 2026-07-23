import {
  Image, Sparkles, MessageSquare, MessagesSquare, LayoutTemplate,
  Sticker, FolderOpen, History, ArrowRight, Wand2, Zap, Layers,
  TrendingUp, Star, FileText, Brain,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TEMPLATES } from '../lib/data';

const QUICK = [
  { id: 'smart-studio', label: 'Smart AI Studio', desc: '5 unique variants from any prompt', icon: Brain, color: 'from-orange-500 to-pink-500', badge: 'NEW' },
  { id: 'editor', label: 'Create Meme', desc: 'Open the full pro editor', icon: Image, color: 'from-sky-500 to-blue-600' },
  { id: 'ai-caption', label: 'AI Captions', desc: '12 styles, 11 languages', icon: MessageSquare, color: 'from-blue-500 to-cyan-500' },
  { id: 'ai-dialogue', label: 'AI Dialogues', desc: '12 types incl. WhatsApp, anime', icon: MessagesSquare, color: 'from-emerald-500 to-teal-500' },
  { id: 'templates', label: 'Templates', desc: '1300+ ready templates', icon: LayoutTemplate, color: 'from-amber-500 to-orange-500' },
  { id: 'stickers', label: 'Stickers', desc: '400+ emoji & stickers', icon: Sticker, color: 'from-rose-500 to-pink-500' },
] as const;

const FEATURES = [
  { icon: Layers, title: 'Pro Layer System', desc: 'Unlimited layers, blend modes, lock, hide.' },
  { icon: Wand2, title: 'AI Caption Engine', desc: '12 styles, 11 languages, fully offline.' },
  { icon: Zap, title: 'Instant Export', desc: 'PNG, JPEG, WEBP, PDF, SVG up to 4K.' },
  { icon: TrendingUp, title: 'Trending Templates', desc: 'Fresh templates across 46+ categories.' },
];

export function Home() {
  const { setView, projects, history, captions } = useApp();
  const trending = TEMPLATES.filter(t => t.trending).slice(0, 6);
  const stats = [
    { label: 'Saved Projects', value: projects.length, icon: FolderOpen, color: 'from-orange-500 to-pink-500' },
    { label: 'Memes Created', value: history.length, icon: History, color: 'from-blue-500 to-cyan-500' },
    { label: 'Captions Saved', value: captions.length, icon: MessageSquare, color: 'from-emerald-500 to-teal-500' },
    { label: 'Favorites', value: projects.filter(p => p.favorite).length + captions.filter(c => c.favorite).length, icon: Star, color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div className="space-y-10 pb-12">
      <section className="relative overflow-hidden rounded-3xl px-6 py-14 lg:py-20 text-center fade-in-up">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-pink-500/5 to-rose-500/10" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass mb-6 text-sm"><Zap className="w-4 h-4 text-orange-400" /><span style={{ color: 'var(--text-secondary)' }}>100% Free · Offline · No paid APIs</span></div>
          <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6" style={{ color: 'var(--text-primary)' }}>Create memes like a pro with<br /><span className="gradient-text">AI-powered MemeMind Studio</span></h1>
          <p className="text-lg lg:text-xl max-w-2xl mx-auto mb-8" style={{ color: 'var(--text-secondary)' }}>A complete meme creation studio with AI captions, 1300+ templates across 46+ categories, 400+ stickers, pro layer editing, and instant export — all free and offline.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => setView('editor')} className="btn-primary flex items-center gap-2"><Image className="w-5 h-5" /> Start Creating</button>
            <button onClick={() => setView('ai-meme')} className="btn-secondary flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI Meme Generator</button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
        {stats.map(s => { const Icon = s.icon; return (
          <div key={s.label} className="card"><div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}><Icon className="w-5 h-5 text-white" /></div><div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{s.value}</div><div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s.label}</div></div>
        );})}
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
          {QUICK.map(a => { const Icon = a.icon; return (
            <div key={a.id} onClick={() => setView(a.id as any)} className="card-hover group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}><Icon className="w-6 h-6 text-white" /></div>
              <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>{a.label}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.desc}</p>
              <div className="flex items-center gap-1 mt-3 text-sm text-orange-400 font-medium">Open <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></div>
            </div>
          );})}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><TrendingUp className="w-6 h-6 text-orange-400" /> Trending Templates</h2>
          <button onClick={() => setView('trending')} className="text-sm text-orange-400 flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {trending.map(t => (
            <div key={t.id} className="card-hover !p-2 group" onClick={() => setView('templates')}>
              <div className="aspect-square rounded-lg overflow-hidden bg-slate-800 mb-2"><img src={t.image} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" /></div>
              <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-5" style={{ color: 'var(--text-primary)' }}>Why MemeMind?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger">
          {FEATURES.map(f => { const Icon = f.icon; return (
            <div key={f.title} className="card"><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500/20 to-pink-500/20 flex items-center justify-center mb-3"><Icon className="w-5 h-5 text-orange-400" /></div><h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{f.title}</h3><p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{f.desc}</p></div>
          );})}
        </div>
      </section>

      {projects.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}><FileText className="w-6 h-6 text-orange-400" /> Recent Projects</h2>
            <button onClick={() => setView('projects')} className="text-sm text-orange-400 flex items-center gap-1 hover:gap-2 transition-all">View all <ArrowRight className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {projects.slice(0, 5).map(p => (
              <div key={p.id} className="card-hover !p-3" onClick={() => setView('projects')}>
                <div className="aspect-square rounded-lg bg-slate-800 mb-2 flex items-center justify-center text-2xl">{p.thumbnail ? <img src={p.thumbnail} alt={p.name} className="w-full h-full object-cover rounded-lg" /> : '🖼️'}</div>
                <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
