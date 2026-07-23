/*
# Meme Template Library — persistent trending template store

## Summary
Creates a `meme_templates` table to maintain a large, continuously-updated
meme template library. Supports trending/viral flags, platform tagging
(Instagram, Facebook, Reddit, X/Twitter, WhatsApp), category classification,
popularity tracking, and freshness scoring for rotation.

This is a single-tenant app (no sign-in), so policies allow anon + authenticated
full CRUD — the template library is intentionally public/shared.

## New Tables
- `meme_templates`
  - `id` (uuid, primary key)
  - `name` (text, not null) — display name
  - `category` (text, not null) — e.g. "Trending", "Tamil", "Programming"
  - `image_url` (text, not null) — full-resolution image URL
  - `thumb_url` (text) — thumbnail URL (defaults to image_url)
  - `width` (int, default 1080)
  - `height` (int, default 1080)
  - `trending` (boolean, default false) — currently trending
  - `viral` (boolean, default false) — viral status
  - `platform` (text, nullable) — "instagram" | "facebook" | "reddit" | "twitter" | "whatsapp" | null
  - `tags` (text[], default '{}') — auto-generated metadata tags
  - `source` (text, default 'local') — "wikimedia" | "pexels" | "user" | "discovered" | "local"
  - `source_url` (text, nullable) — original URL if discovered
  - `popularity` (int, default 0) — usage count for ranking
  - `freshness_score` (float, default 1.0) — 0..1, decays over time
  - `top_text` (text, default '') — suggested top caption
  - `bottom_text` (text, default '') — suggested bottom caption
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

## Indexes
- `idx_meme_templates_category` — filter by category
- `idx_meme_templates_trending` — filter trending
- `idx_meme_templates_platform` — filter by platform
- `idx_meme_templates_popularity` — sort by popularity
- `idx_meme_templates_tags` — GIN index for tag array queries
- `idx_meme_templates_freshness` — sort by freshness

## Security
- RLS enabled on `meme_templates`.
- 4 policies (SELECT/INSERT/UPDATE/DELETE) allowing anon + authenticated full access
  because the template library is intentionally public/shared (single-tenant, no auth).
*/

CREATE TABLE IF NOT EXISTS meme_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  image_url text NOT NULL,
  thumb_url text DEFAULT '',
  width int NOT NULL DEFAULT 1080,
  height int NOT NULL DEFAULT 1080,
  trending boolean NOT NULL DEFAULT false,
  viral boolean NOT NULL DEFAULT false,
  platform text,
  tags text[] NOT NULL DEFAULT '{}',
  source text NOT NULL DEFAULT 'local',
  source_url text,
  popularity int NOT NULL DEFAULT 0,
  freshness_score float NOT NULL DEFAULT 1.0,
  top_text text NOT NULL DEFAULT '',
  bottom_text text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE meme_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_meme_templates" ON meme_templates;
CREATE POLICY "anon_select_meme_templates"
ON meme_templates FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_meme_templates" ON meme_templates;
CREATE POLICY "anon_insert_meme_templates"
ON meme_templates FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_meme_templates" ON meme_templates;
CREATE POLICY "anon_update_meme_templates"
ON meme_templates FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_meme_templates" ON meme_templates;
CREATE POLICY "anon_delete_meme_templates"
ON meme_templates FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_meme_templates_category ON meme_templates (category);
CREATE INDEX IF NOT EXISTS idx_meme_templates_trending ON meme_templates (trending) WHERE trending = true;
CREATE INDEX IF NOT EXISTS idx_meme_templates_platform ON meme_templates (platform);
CREATE INDEX IF NOT EXISTS idx_meme_templates_popularity ON meme_templates (popularity DESC);
CREATE INDEX IF NOT EXISTS idx_meme_templates_tags ON meme_templates USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_meme_templates_freshness ON meme_templates (freshness_score DESC);

-- updated_at auto-maintenance trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_meme_templates_updated_at ON meme_templates;
CREATE TRIGGER trg_meme_templates_updated_at
BEFORE UPDATE ON meme_templates
FOR EACH ROW EXECUTE FUNCTION update_updated_at();