// Smart Template Discovery Edge Function
// Searches copyright-free image sources (Wikimedia Commons) for templates
// matching the requested category, validates them, and saves to the DB
// with auto-generated metadata and tags.

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface DiscoveryRequest {
  query: string;
  category: string;
  limit?: number;
}

interface DiscoveredTemplate {
  name: string;
  category: string;
  imageUrl: string;
  thumbUrl: string;
  width: number;
  height: number;
  tags: string[];
  source: string;
  sourceUrl: string;
}

// Wikimedia Commons search — free, no key, CORS-enabled
async function searchWikimedia(term: string, count: number): Promise<DiscoveredTemplate[]> {
  const cleanTerm = `${term} -meme -caption -"text on" -watermark -logo -sticker -"speech bubble" -"rage comic" -"image macro" -demotivational -"top text" -"bottom text" -trollface`;
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&` +
    `generator=search&gsrnamespace=6&gsrlimit=${count}&gsrsearch=${encodeURIComponent(cleanTerm)}`;

  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error('Wikimedia fetch failed');
  const data = await res.json();
  const pages = data?.query?.pages;
  if (!pages) return [];

  const templates: DiscoveredTemplate[] = [];
  for (const page of Object.values<any>(pages)) {
    const title = page.title || term;
    const imgInfo = page.imageinfo?.[0];
    if (imgInfo?.url) {
      const altName = title.replace(/^File:/, '');
      templates.push({
        name: altName.replace(/\.(jpg|jpeg|png|gif|svg|webp)$/i, '').replace(/[-_]/g, ' ').trim(),
        category: term,
        imageUrl: imgInfo.url,
        thumbUrl: imgInfo.thumburl || imgInfo.url,
        width: imgInfo.width || 1080,
        height: imgInfo.height || 1080,
        tags: [term.toLowerCase(), 'discovered', 'wikimedia'],
        source: 'wikimedia',
        sourceUrl: imgInfo.descriptionurl || imgInfo.url,
      });
    }
  }
  return templates;
}

// Auto-generate metadata tags from the template name and category
function generateTags(name: string, category: string): string[] {
  const words = name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const tags = new Set<string>([category.toLowerCase(), 'discovered']);
  words.forEach(w => tags.add(w));
  return Array.from(tags).slice(0, 10);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { query, category, limit = 10 }: DiscoveryRequest = await req.json();

    if (!query || !category) {
      return new Response(
        JSON.stringify({ error: "query and category are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Search Wikimedia Commons
    const discovered = await searchWikimedia(query, limit);

    if (discovered.length === 0) {
      return new Response(
        JSON.stringify({ templates: [], message: "No templates found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Save to Supabase
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const rows = discovered.map(t => ({
      name: t.name,
      category: t.category,
      image_url: t.imageUrl,
      thumb_url: t.thumbUrl,
      width: t.width,
      height: t.height,
      tags: generateTags(t.name, t.category),
      source: 'discovered',
      source_url: t.sourceUrl,
      trending: true,
      freshness_score: 1.0,
    }));

    const { data, error } = await supabase
      .from('meme_templates')
      .insert(rows)
      .select('id, name, category, image_url, thumb_url, width, height, tags');

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ templates: data, count: data?.length || 0 }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
