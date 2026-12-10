# THE PRESS TIME — দ্য প্রেস টাইম (সময়ের সংবাদ)

*Independent News • In-depth Analysis • Global Perspective*

A modern Vite, React 19, React Router v7, and Tailwind CSS v4 frontend for **THE PRESS TIME**, connected to the shared multi-tenant Django newsroom backend (`NEWS_TENANT_SLUG=thepresstime`).

## Features

- **Brand Identity**: International editorial design system in Navy Blue (`#142C49`), Crimson Red (`#C92332`), White (`#FFFFFF`), Dark Ink (`#20242A`), and Light Grey (`#F2F4F7`), with optional Dark Mode.
- **18-Section Homepage**: Top utility bar with **বাংলা / English** language switch, masthead with official logo, sticky navigation (12 core categories), live Breaking News ticker, Lead Story, Top Stories, category bands, Video News & Photo Stories strip, Newsletter subscription, and full editorial footer.
- **Full Route & Admin Parity**: Home, Category, Article Reader (with AI Summary, Audio Playback, Video Player, Schema.org `NewsArticle` JSON-LD, and Long-form badge), Search/Archive, Today's News, Calendar Archive, Photo Stories, Video News, English Edition, Print Edition, Legal & Policy pages, and the complete `/admin/*` newsroom dashboard.

## Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm test
npm run lint
npm run build
```
