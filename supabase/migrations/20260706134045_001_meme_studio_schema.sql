/*
# MemeMind AI Studio Database Schema

This migration creates the complete database structure for the AI-powered meme creation platform.

1. New Tables
- `templates`: Meme templates with categories and image URLs
- `stickers`: Sticker library with categories and emojis
- `user_settings`: User preferences for theme, fonts, and editor settings
- `saved_projects`: User work-in-progress projects
- `caption_history`: AI-generated caption history for regeneration
- `memes`: Stores created memes with their canvas state and metadata

2. Security
- Enable RLS on all tables.
- Allow anon + authenticated CRUD (single-tenant, public data model).

3. Important Notes
- Canvas state stored as JSONB for flexibility
- Caption history supports regeneration and tracking
*/

-- Templates table: meme templates library (created first, referenced by others)
CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  image_url text NOT NULL,
  thumbnail_url text,
  width integer DEFAULT 800,
  height integer DEFAULT 600,
  is_popular boolean DEFAULT false,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Stickers table: sticker and emoji library
CREATE TABLE IF NOT EXISTS stickers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  emoji text,
  image_url text,
  width integer DEFAULT 100,
  height integer DEFAULT 100,
  created_at timestamptz DEFAULT now()
);

-- User settings table: preferences and customization
CREATE TABLE IF NOT EXISTS user_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme text DEFAULT 'dark',
  default_font text DEFAULT 'Impact',
  default_font_size integer DEFAULT 48,
  default_text_color text DEFAULT '#ffffff',
  default_outline_color text DEFAULT '#000000',
  canvas_grid boolean DEFAULT true,
  snap_to_grid boolean DEFAULT true,
  auto_save boolean DEFAULT true,
  keyboard_shortcuts jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Saved projects table: work-in-progress projects
CREATE TABLE IF NOT EXISTS saved_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Untitled Project',
  canvas_state jsonb NOT NULL DEFAULT '{}',
  template_id uuid REFERENCES templates(id) ON DELETE SET NULL,
  auto_save boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Caption history table: AI-generated caption tracking
CREATE TABLE IF NOT EXISTS caption_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt text NOT NULL,
  generated_caption text NOT NULL,
  style text DEFAULT 'funny',
  language text DEFAULT 'english',
  rating integer CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Memes table: completed meme creations (references templates)
CREATE TABLE IF NOT EXISTS memes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'Untitled Meme',
  template_id uuid REFERENCES templates(id) ON DELETE SET NULL,
  canvas_state jsonb NOT NULL DEFAULT '{}',
  image_url text,
  width integer NOT NULL DEFAULT 800,
  height integer NOT NULL DEFAULT 600,
  format text NOT NULL DEFAULT 'png',
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE caption_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE memes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for templates
DROP POLICY IF EXISTS "anon_select_templates" ON templates;
CREATE POLICY "anon_select_templates" ON templates FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_templates" ON templates;
CREATE POLICY "anon_insert_templates" ON templates FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_templates" ON templates;
CREATE POLICY "anon_update_templates" ON templates FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_templates" ON templates;
CREATE POLICY "anon_delete_templates" ON templates FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for stickers
DROP POLICY IF EXISTS "anon_select_stickers" ON stickers;
CREATE POLICY "anon_select_stickers" ON stickers FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_stickers" ON stickers;
CREATE POLICY "anon_insert_stickers" ON stickers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_stickers" ON stickers;
CREATE POLICY "anon_update_stickers" ON stickers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_stickers" ON stickers;
CREATE POLICY "anon_delete_stickers" ON stickers FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for user_settings
DROP POLICY IF EXISTS "anon_select_user_settings" ON user_settings;
CREATE POLICY "anon_select_user_settings" ON user_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_user_settings" ON user_settings;
CREATE POLICY "anon_insert_user_settings" ON user_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_user_settings" ON user_settings;
CREATE POLICY "anon_update_user_settings" ON user_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- RLS Policies for saved_projects
DROP POLICY IF EXISTS "anon_select_saved_projects" ON saved_projects;
CREATE POLICY "anon_select_saved_projects" ON saved_projects FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_saved_projects" ON saved_projects;
CREATE POLICY "anon_insert_saved_projects" ON saved_projects FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_saved_projects" ON saved_projects;
CREATE POLICY "anon_update_saved_projects" ON saved_projects FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_saved_projects" ON saved_projects;
CREATE POLICY "anon_delete_saved_projects" ON saved_projects FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for caption_history
DROP POLICY IF EXISTS "anon_select_caption_history" ON caption_history;
CREATE POLICY "anon_select_caption_history" ON caption_history FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_caption_history" ON caption_history;
CREATE POLICY "anon_insert_caption_history" ON caption_history FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_caption_history" ON caption_history;
CREATE POLICY "anon_delete_caption_history" ON caption_history FOR DELETE TO anon, authenticated USING (true);

-- RLS Policies for memes
DROP POLICY IF EXISTS "anon_select_memes" ON memes;
CREATE POLICY "anon_select_memes" ON memes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_memes" ON memes;
CREATE POLICY "anon_insert_memes" ON memes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_memes" ON memes;
CREATE POLICY "anon_update_memes" ON memes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_memes" ON memes;
CREATE POLICY "anon_delete_memes" ON memes FOR DELETE TO anon, authenticated USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_memes_created_at ON memes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category);
CREATE INDEX IF NOT EXISTS idx_stickers_category ON stickers(category);
CREATE INDEX IF NOT EXISTS idx_saved_projects_updated_at ON saved_projects(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_caption_history_created_at ON caption_history(created_at DESC);