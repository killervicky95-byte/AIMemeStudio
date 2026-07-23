// Template suggestion engine — queries Supabase + local templates,
// applies rotation/dedup, and returns grouped suggestions.
// Groups: Top 20 best matches, Top 10 trending, Top 10 classic, Top 10 Tamil, Recently added.

import { createClient } from '@supabase/supabase-js';
import { TEMPLATES } from './data';
import type { Template } from '../types';
import { detectTrendingIntent } from './intentEngine';
import type { TrendingKind, Platform } from './intentEngine';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export interface TemplateSuggestion {
  bestMatches: Template[];
  trending: Template[];
  classic: Template[];
  tamil: Template[];
  recentlyAdded: Template[];
}

// ── User history tracking (persistent across sessions via localStorage) ──────
const HISTORY_KEY = 'meme_template_history';
const MAX_HISTORY = 200;

function loadHistory(): Set<string> {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch { return new Set(); }
}

function saveHistory(ids: Set<string>) {
  try {
    const arr = Array.from(ids).slice(-MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(arr));
  } catch { /* ignore quota errors */ }
}

const userHistory = loadHistory();

export function recordTemplateUsage(templateId: string) {
  userHistory.add(templateId);
  if (userHistory.size > MAX_HISTORY) {
    // Trim oldest entries (first inserted)
    const arr = Array.from(userHistory).slice(-MAX_HISTORY);
    userHistory.clear();
    arr.forEach(id => userHistory.add(id));
  }
  saveHistory(userHistory);
}

export function clearUserHistory() {
  userHistory.clear();
  saveHistory(userHistory);
}

// Session dedup — tracks template IDs already shown to avoid repetition
const shownIds = new Set<string>();
export function clearTemplateSession() { shownIds.clear(); }

// Rotation seed based on day-of-year + hour for freshness
function rotationSeed(): number {
  const now = new Date();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  return dayOfYear * 24 + now.getHours();
}

// Shuffle with a seed for deterministic rotation per time window
function seededShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  let s = seed;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Score a template by freshness + popularity, penalizing user history
function scoreTemplate(t: Template): number {
  const popularity = t.popularity || 0;
  const freshness = (t as any).freshnessScore ?? 0.5;
  const historyPenalty = userHistory.has(t.id) ? -0.3 : 0;
  return popularity * 0.01 + freshness * 0.5 + historyPenalty;
}

// Sort by score (highest first)
function sortByScore(templates: Template[]): Template[] {
  return [...templates].sort((a, b) => scoreTemplate(b) - scoreTemplate(a));
}

// Deduplicate against session and within results
function dedupAgainstSession(templates: Template[]): Template[] {
  const seen = new Set<string>();
  return templates.filter(t => {
    if (shownIds.has(t.id) || seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}

// Mark templates as shown
function markShown(templates: Template[]) {
  templates.forEach(t => shownIds.add(t.id));
}

// Merge DB templates with local templates, DB taking priority
function mergeTemplates(dbTemplates: Template[], localTemplates: Template[]): Template[] {
  const seen = new Set<string>();
  const merged: Template[] = [];
  for (const t of dbTemplates) {
    if (!seen.has(t.id)) { seen.add(t.id); merged.push(t); }
  }
  for (const t of localTemplates) {
    if (!seen.has(t.id)) { seen.add(t.id); merged.push(t); }
  }
  return merged;
}

// Convert DB row to Template
interface DBTemplate {
  id: string;
  name: string;
  category: string;
  image_url: string;
  thumb_url: string;
  width: number;
  height: number;
  trending: boolean;
  viral: boolean;
  platform: string | null;
  tags: string[];
  popularity: number;
  freshness_score: number;
  top_text: string;
  bottom_text: string;
  created_at: string;
}

function dbToTemplate(row: DBTemplate): Template {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    image: row.image_url,
    width: row.width,
    height: row.height,
    trending: row.trending,
    viral: row.viral,
    platform: row.platform,
    tags: row.tags || [],
    popularity: row.popularity,
    topText: row.top_text || '',
    bottomText: row.bottom_text || '',
  };
}

// Fetch templates from Supabase with optional filters
async function fetchDBTemplates(opts: {
  category?: string;
  trending?: boolean;
  viral?: boolean;
  platform?: string;
  limit?: number;
  orderBy?: string;
  ascending?: boolean;
}): Promise<Template[]> {
  let query = supabase.from('meme_templates').select('*');
  if (opts.category && opts.category !== 'All') query = query.eq('category', opts.category);
  if (opts.trending !== undefined) query = query.eq('trending', opts.trending);
  if (opts.viral !== undefined) query = query.eq('viral', opts.viral);
  if (opts.platform) query = query.eq('platform', opts.platform);
  if (opts.orderBy) query = query.order(opts.orderBy, { ascending: opts.ascending ?? false });
  if (opts.limit) query = query.limit(opts.limit);

  const { data, error } = await query;
  if (error || !data) return [];
  return (data as DBTemplate[]).map(dbToTemplate);
}

// Fetch recently added DB templates
async function fetchRecentlyAdded(limit: number): Promise<Template[]> {
  const { data, error } = await supabase
    .from('meme_templates')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return (data as DBTemplate[]).map(dbToTemplate);
}

// Main entry: get grouped template suggestions for a prompt
export async function getTemplateSuggestions(prompt: string): Promise<TemplateSuggestion> {
  const trendingIntent = detectTrendingIntent(prompt);
  const seed = rotationSeed();

  // Fetch from DB (trending, recently added)
  const [dbTrending, dbRecent] = await Promise.all([
    fetchDBTemplates({ trending: true, limit: 30, orderBy: 'popularity' }),
    fetchRecentlyAdded(30),
  ]);

  // Local templates as the base pool
  const localAll = TEMPLATES;
  const localTrending = localAll.filter(t => t.trending);
  const localClassic = localAll.filter(t => t.category === 'Classic' || t.category === 'Reaction');
  const localTamil = localAll.filter(t =>
    t.category === 'Tamil' || t.category === 'Tamil Cinema' ||
    t.category === 'Vijay' || t.category === 'Ajith' ||
    t.category === 'Rajinikanth' || t.category === 'Kamal Haasan' ||
    t.category === 'Sivakarthikeyan' || t.category === 'Dhanush'
  );

  // Merge DB + local
  const allTrending = mergeTemplates(dbTrending, localTrending);
  const allRecent = mergeTemplates(dbRecent, localAll.slice(0, 30));

  // Best matches: filter by trending intent
  let bestMatchPool = localAll;
  if (trendingIntent.platform) {
    bestMatchPool = localAll.filter(t => t.platform === trendingIntent.platform);
    if (bestMatchPool.length < 20) bestMatchPool = localAll;
  } else if (trendingIntent.tamil) {
    bestMatchPool = localTamil;
    if (bestMatchPool.length < 20) bestMatchPool = localAll;
  }

  // Rotate and deduplicate — shuffle first for variety, then sort by score
  // so fresh + popular templates surface to the top while still rotating.
  const shuffledBest = sortByScore(seededShuffle(bestMatchPool, seed));
  const shuffledTrending = sortByScore(seededShuffle(allTrending, seed + 1));
  const shuffledClassic = seededShuffle(localClassic, seed + 2);
  const shuffledTamil = sortByScore(seededShuffle(localTamil, seed + 3));
  const shuffledRecent = sortByScore(seededShuffle(allRecent, seed + 4));

  const bestMatches = dedupAgainstSession(shuffledBest).slice(0, 20);
  markShown(bestMatches);

  const trending = dedupAgainstSession(shuffledTrending).slice(0, 10);
  markShown(trending);

  const classic = dedupAgainstSession(shuffledClassic).slice(0, 10);
  markShown(classic);

  const tamil = dedupAgainstSession(shuffledTamil).slice(0, 10);
  markShown(tamil);

  const recentlyAdded = dedupAgainstSession(shuffledRecent).slice(0, 10);
  markShown(recentlyAdded);

  return { bestMatches, trending, classic, tamil, recentlyAdded };
}

// Get templates by category (for gallery browsing)
export async function getTemplatesByCategory(category: string, limit = 100): Promise<Template[]> {
  const [dbTemplates] = await Promise.all([
    fetchDBTemplates({ category, limit, orderBy: 'popularity' }),
  ]);

  let local = TEMPLATES;
  if (category !== 'All') local = TEMPLATES.filter(t => t.category === category);

  const merged = mergeTemplates(dbTemplates, local);
  return sortByScore(seededShuffle(merged, rotationSeed())).slice(0, limit);
}

// Get trending templates (for trending page)
export async function getTrendingTemplates(limit = 30): Promise<Template[]> {
  const [dbTrending] = await Promise.all([
    fetchDBTemplates({ trending: true, limit, orderBy: 'popularity' }),
  ]);
  const localTrending = TEMPLATES.filter(t => t.trending);
  const merged = mergeTemplates(dbTrending, localTrending);
  return sortByScore(seededShuffle(merged, rotationSeed())).slice(0, limit);
}

// Increment popularity when a template is used
export async function incrementTemplatePopularity(templateId: string): Promise<void> {
  recordTemplateUsage(templateId);
  try {
    await supabase.rpc('increment_template_popularity', { template_id: templateId });
  } catch {
    // Best-effort — don't block UI
  }
}

// Save a discovered template to the DB
export async function saveDiscoveredTemplate(template: {
  name: string;
  category: string;
  imageUrl: string;
  thumbUrl?: string;
  width?: number;
  height?: number;
  tags?: string[];
  source?: string;
  sourceUrl?: string;
}): Promise<boolean> {
  const { error } = await supabase.from('meme_templates').insert({
    name: template.name,
    category: template.category,
    image_url: template.imageUrl,
    thumb_url: template.thumbUrl || template.imageUrl,
    width: template.width || 1080,
    height: template.height || 1080,
    tags: template.tags || [],
    source: template.source || 'discovered',
    source_url: template.sourceUrl,
    trending: true,
    freshness_score: 1.0,
  });
  return !error;
}

export type { TrendingKind, Platform };
