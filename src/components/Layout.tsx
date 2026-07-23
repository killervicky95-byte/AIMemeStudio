import { useState, useEffect, ReactNode } from 'react';
import {
  Home, Image, Sparkles, MessageSquare, MessagesSquare, LayoutTemplate,
  TrendingUp, Sticker, Type, History, FolderOpen, User, Settings as SettingsIcon,
  HelpCircle, Info, Menu, Search, Sun, Moon, Bell, Check, AlertCircle, Wand2, Brain,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { View } from '../types';

const NAV: { id: View; label: string; icon: any; badge?: string }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'smart-studio', label: 'Smart AI Studio', icon: Brain, badge: 'NEW' },
  { id: 'editor', label: 'Create Meme', icon: Image },
  { id: 'ai-meme', label: 'AI Meme Generator', icon: Sparkles },
  { id: 'ai-caption', label: 'AI Caption Generator', icon: MessageSquare },
  { id: 'ai-dialogue', label: 'AI Dialogue Generator', icon: MessagesSquare },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'trending', label: 'Trending Templates', icon: TrendingUp },
  { id: 'stickers', label: 'Sticker Library', icon: Sticker },
  { id: 'fonts', label: 'Fonts Library', icon: Type },
  { id: 'history', label: 'Meme History', icon: History },
  { id: 'projects', label: 'Saved Projects', icon: FolderOpen },
  { id: 'profile', label: 'User Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'help', label: 'Help Center', icon: HelpCircle },
  { id: 'about', label: 'About', icon: Info },
];

const SHORTCUTS: Record<string, View> = {
  'g h': 'home', 'g e': 'editor', 'g a': 'smart-studio', 'g m': 'ai-meme', 'g c': 'ai-caption',
  'g d': 'ai-dialogue', 'g t': 'templates', 'g r': 'trending', 'g s': 'stickers',
  'g f': 'fonts', 'g y': 'history', 'g p': 'projects', 'g o': 'profile', 'g n': 'settings',
};

export function Layout({ children }: { children: ReactNode }) {
  const { view, setView, theme, toggleTheme, profile, searchQuery, setSearchQuery, toast, settings } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [keyBuffer, setKeyBuffer] = useState('');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); document.getElementById('global-search')?.focus(); return; }
      if (e.key === 't' || e.key === 'T') { toggleTheme(); return; }
      const next = keyBuffer + e.key.toLowerCase();
      setKeyBuffer(next);
      const match = SHORTCUTS[next];
      if (match) { setView(match); setKeyBuffer(''); return; }
      if (!Object.keys(SHORTCUTS).some(k => k.startsWith(next) && k !== next)) setKeyBuffer('');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [keyBuffer, setView, toggleTheme]);

  useEffect(() => { setSidebarOpen(false); setProfileOpen(false); }, [view]);

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 flex-shrink-0 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`} style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)' }}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-5 border-b" style={{ borderColor: 'var(--border-color)' }}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-lg shadow-orange-500/30"><Wand2 className="w-5 h-5 text-white" /></div>
            <div><h1 className="font-bold text-sm leading-tight" style={{ color: 'var(--text-primary)' }}>MemeMind</h1><p className="text-xs gradient-text font-semibold">AI Studio</p></div>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {NAV.map(item => { const Icon = item.icon; return (
              <button key={item.id} onClick={() => setView(item.id)} className={`nav-item w-full ${view === item.id ? 'active' : ''}`} aria-current={view === item.id ? 'page' : undefined}>
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 text-white">{item.badge}</span>}
              </button>
            );})}
          </nav>
          <div className="px-4 py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}><p className="font-medium">100% Free · Offline</p><p className="mt-1 opacity-60">No paid APIs · v1.0</p></div>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 lg:px-6 py-3 glass" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <button className="lg:hidden btn-ghost" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu className="w-5 h-5" /></button>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <input id="global-search" type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search... (press /)" className="input-field pl-10 py-2 text-sm" aria-label="Search" />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button className="btn-ghost" onClick={toggleTheme} aria-label="Toggle theme (T)" title="Toggle theme (T)">{theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
            {settings.autoSave && <button className="btn-ghost relative" aria-label="Notifications"><Bell className="w-5 h-5" /><span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500" /></button>}
            <div className="relative">
              <button onClick={() => setProfileOpen(o => !o)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-white/5 transition-colors" aria-label="User profile">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{profile.avatar}</div>
                <span className="hidden sm:block text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{profile.name}</span>
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 card p-2 z-40 scale-in">
                    <div className="px-3 py-2 border-b mb-1" style={{ borderColor: 'var(--border-color)' }}><p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{profile.name}</p><p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{profile.bio}</p></div>
                    <button onClick={() => setView('profile')} className="nav-item w-full"><User className="w-4 h-4" /> Profile</button>
                    <button onClick={() => setView('settings')} className="nav-item w-full"><SettingsIcon className="w-4 h-4" /> Settings</button>
                    <button onClick={() => setView('help')} className="nav-item w-full"><HelpCircle className="w-4 h-4" /> Help</button>
                    <button onClick={() => setView('about')} className="nav-item w-full"><Info className="w-4 h-4" /> About</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 scale-in">
          <div className="card flex items-center gap-3 px-4 py-3 shadow-2xl min-w-[260px]" role="status" aria-live="polite">
            {toast.type === 'success' && <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
            {toast.type === 'info' && <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />}
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
