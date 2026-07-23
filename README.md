# MemeMind AI Studio

A professional AI-powered meme creation platform. 100% free and open source.

![MemeMind AI Studio](https://images.pexels.com/photos/3756665/pexels-photo-3756665.jpeg)

## Features

### AI Caption Generator
- **100% Free & Offline** - No external APIs required
- Supports **English and Tamil**
- 7 caption styles: Funny, Sarcastic, Wholesome, Motivational, Ironic, Educational, Professional
- Auto-detects context from prompts
- Improve captions (funnier, shorter, grammar, punchier)
- Infinite regeneration

### Template Gallery
- 26 curated templates across 11 categories
- Classic, Trending, Anime, Gaming, Movie, Sports, Educational, Business, Tech, Political, Blank
- Search and filter functionality
- Custom image upload support

### Meme Editor
- Drag-and-drop text positioning
- 20 fonts with customizable size, weight, style
- Fill and outline colors with adjustable width
- Text rotation and opacity
- Alignment controls (left, center, right)
- Lock/unlock layers
- Undo/redo with full history
- Zoom controls with grid overlay
- Canvas size adjustment
- Transparent background support

### Sticker Library
- 55 stickers and emojis across categories
- Copy to clipboard functionality

### Export Options
- PNG (with transparency)
- JPG
- WEBP
- PDF

### User Features
- Meme history with grid/list views
- Saved projects for work-in-progress
- Customizable settings (theme, fonts, canvas grid)
- Help center with FAQ
- Dark/Light theme support

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase (PostgreSQL database) - Optional
- **AI**: Local/offline caption generation
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/mememind-ai-studio.git
cd mememind-ai-studio
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Configure Supabase for database features:
```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

> **Note**: The app works without Supabase configuration. Database features will be disabled until configured.

4. Start the development server:
```bash
npm run dev
```

5. Open http://localhost:5173 in your browser

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
mememind-ai-studio/
├── src/
│   ├── components/       # React components
│   │   ├── AICaptionGenerator.tsx
│   │   ├── Help.tsx
│   │   ├── History.tsx
│   │   ├── Home.tsx
│   │   ├── Layout.tsx
│   │   ├── MemeEditor.tsx
│   │   ├── SavedProjects.tsx
│   │   ├── Settings.tsx
│   │   ├── Stickers.tsx
│   │   └── Templates.tsx
│   ├── context/          # React context
│   │   └── AppContext.tsx
│   ├── lib/              # Utilities
│   │   ├── aiCaptionGenerator.ts
│   │   └── supabase.ts
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+Z | Undo |
| Ctrl+Y | Redo |
| T | Add Text |
| V | Select Tool |
| B | Draw Tool |
| Delete | Delete Selected |
| Ctrl+S | Save Project |
| Ctrl+E | Export |

## License

MIT License - Free for personal and commercial use.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Made with ❤️ by the MemeMind Team
