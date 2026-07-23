import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { View, Theme, UserSettings, MemeProject, CaptionResult, UserProfile } from '../types';
import { DEFAULT_SETTINGS } from '../types';

const KEYS = {
  settings: 'mememind_settings', projects: 'mememind_projects',
  history: 'mememind_history', captions: 'mememind_captions', profile: 'mememind_profile',
};

interface AppContextType {
  view: View; theme: Theme; settings: UserSettings;
  projects: MemeProject[]; history: MemeProject[]; captions: CaptionResult[];
  profile: UserProfile; searchQuery: string;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  currentProject: MemeProject | null;
  setView: (v: View) => void; setTheme: (t: Theme) => void; toggleTheme: () => void;
  updateSettings: (s: Partial<UserSettings>) => void;
  saveProject: (p: MemeProject) => void; deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void; toggleFavorite: (id: string) => void;
  loadProject: (p: MemeProject) => void; setCurrentProject: (p: MemeProject | null) => void;
  addToHistory: (p: MemeProject) => void; clearHistory: () => void;
  addCaption: (c: CaptionResult) => void; deleteCaption: (id: string) => void;
  toggleCaptionFavorite: (id: string) => void;
  updateProfile: (p: Partial<UserProfile>) => void;
  setSearchQuery: (q: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | null>(null);

function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}
function save<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* full */ }
}

const defaultProfile: UserProfile = { name: 'Meme Creator', bio: 'Making memes since forever', avatar: 'MC' };

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(() => load(KEYS.settings, DEFAULT_SETTINGS));
  const [view, setView] = useState<View>('home');
  const [projects, setProjects] = useState<MemeProject[]>(() => load(KEYS.projects, []));
  const [history, setHistory] = useState<MemeProject[]>(() => load(KEYS.history, []));
  const [captions, setCaptions] = useState<CaptionResult[]>(() => load(KEYS.captions, []));
  const [profile, setProfile] = useState<UserProfile>(() => load(KEYS.profile, defaultProfile));
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [currentProject, setCurrentProject] = useState<MemeProject | null>(null);

  useEffect(() => save(KEYS.settings, settings), [settings]);
  useEffect(() => save(KEYS.projects, projects), [projects]);
  useEffect(() => save(KEYS.history, history), [history]);
  useEffect(() => save(KEYS.captions, captions), [captions]);
  useEffect(() => save(KEYS.profile, profile), [profile]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', settings.theme === 'dark');
    html.classList.toggle('high-contrast', settings.highContrast);
    html.dataset.fontSize = settings.fontSize;
  }, [settings.theme, settings.highContrast, settings.fontSize]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => setToast({ message, type }), []);
  const setTheme = useCallback((t: Theme) => setSettings(p => ({ ...p, theme: t })), []);
  const toggleTheme = useCallback(() => setSettings(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })), []);
  const updateSettings = useCallback((s: Partial<UserSettings>) => setSettings(p => ({ ...p, ...s })), []);

  const saveProject = useCallback((p: MemeProject) => {
    setProjects(prev => {
      const idx = prev.findIndex(x => x.id === p.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = { ...p, updatedAt: new Date().toISOString() }; return n; }
      return [{ ...p, updatedAt: new Date().toISOString() }, ...prev];
    });
  }, []);
  const deleteProject = useCallback((id: string) => setProjects(p => p.filter(x => x.id !== id)), []);
  const duplicateProject = useCallback((id: string) => {
    setProjects(prev => { const o = prev.find(p => p.id === id); if (!o) return prev; return [{ ...o, id: crypto.randomUUID(), name: `${o.name} (copy)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), favorite: false }, ...prev]; });
  }, []);
  const toggleFavorite = useCallback((id: string) => setProjects(p => p.map(x => x.id === id ? { ...x, favorite: !x.favorite } : x)), []);
  const loadProject = useCallback((p: MemeProject) => { setCurrentProject(p); setView('editor'); }, []);
  const addToHistory = useCallback((p: MemeProject) => setHistory(prev => [{ ...p }, ...prev].slice(0, 100)), []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const addCaption = useCallback((c: CaptionResult) => setCaptions(p => [c, ...p].slice(0, 200)), []);
  const deleteCaption = useCallback((id: string) => setCaptions(p => p.filter(c => c.id !== id)), []);
  const toggleCaptionFavorite = useCallback((id: string) => setCaptions(p => p.map(c => c.id === id ? { ...c, favorite: !c.favorite } : c)), []);
  const updateProfile = useCallback((p: Partial<UserProfile>) => {
    setProfile(prev => { const n = { ...prev, ...p }; if (p.name) n.avatar = p.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || prev.avatar; return n; });
  }, []);

  const value: AppContextType = {
    view, theme: settings.theme, settings, projects, history, captions, profile,
    searchQuery, toast, currentProject,
    setView, setTheme, toggleTheme, updateSettings,
    saveProject, deleteProject, duplicateProject, toggleFavorite, loadProject,
    setCurrentProject, addToHistory, clearHistory,
    addCaption, deleteCaption, toggleCaptionFavorite,
    updateProfile, setSearchQuery, showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
