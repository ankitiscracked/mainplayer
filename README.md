# Story Canvas

Transform your thoughts and emotions into visual stories using AI.

## Setup

1. Install dependencies:
```bash
bun install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Fill in your API keys in `.env`:
```
GEMINI_API_KEY=your_gemini_api_key_here
SUPABASE_URL=your_supabase_url_here  
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Development

Start the development server:
```bash
bun run dev
```

## Features

- 🎨 Choose from 3 visual themes (Anime, Cinematic, Abstract)
- ✍️ Write about your emotions and experiences  
- 🤖 AI generates a cohesive 3-panel visual story
- 📱 Responsive design with Nuxt UI

## Tech Stack

- **Framework**: Nuxt 3
- **UI**: Nuxt UI + Tailwind CSS
- **AI**: Google Gemini Pro
- **Backend**: Supabase (planned)
- **Runtime**: Bun

## Next Steps

- [ ] Implement actual Gemini image generation
- [ ] Add Supabase database integration
- [ ] Add user authentication
- [ ] Story saving and sharing features
