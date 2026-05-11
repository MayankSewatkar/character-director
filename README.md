# Director.AI

Turn your character into a cinematic AI-generated video. Upload an image, describe your scene — Claude writes the perfect Runway prompt, Runway Gen-3 renders the video.

## Demo

```
Upload character image → Describe scene → Pick style & camera → Generate
Claude Opus crafts prompt → Runway Gen-3 renders → Watch & download
```

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, Tailwind CSS |
| AI Prompt | Anthropic Claude Opus (`claude-opus-4-5`) |
| Video Generation | Runway Gen-3 Alpha Turbo |
| Language | TypeScript |

## Features

- **Drag & drop character upload** — auto-resizes to 1024px, JPEG-compressed before sending
- **Claude-powered prompting** — system prompt is cache-warmed for fast, cheap repeated calls
- **Image-to-video** — your character stays visually consistent across the video
- **Text-to-video fallback** — works without an image too
- **8 visual styles** — Cinematic, Action, Horror, Romance, Sci-Fi, Fantasy, Anime, Documentary
- **8 camera motions** — Static, Pan, Zoom, Tracking, Orbit, Aerial, and more
- **5s or 10s duration** toggle
- **Live progress bar** — polls Runway every 5 seconds, shows generation %
- **In-browser playback** + one-click download

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/MayankSewatkar/character-director.git
cd character-director
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your keys:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
RUNWAY_API_KEY=your_runway_api_key_here
```

- **Anthropic API key** → [console.anthropic.com](https://console.anthropic.com)
- **Runway API key** → [app.runwayml.com/account/api-keys](https://app.runwayml.com/account/api-keys)

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
character-director/
├── app/
│   ├── page.tsx                          # Main UI + state management
│   ├── layout.tsx                        # Root layout, Inter font, metadata
│   ├── globals.css                       # Tailwind base + dark theme
│   └── api/
│       ├── generate-prompt/route.ts      # POST — Claude writes the video prompt
│       ├── generate-video/route.ts       # POST — starts Runway video task
│       └── video-status/[taskId]/route.ts # GET — polls Runway task status
├── components/
│   ├── CharacterUpload.tsx               # Drag & drop image upload with preview
│   ├── SceneForm.tsx                     # Style, camera, duration, generate button
│   └── VideoOutput.tsx                  # Prompt card, progress bar, video player
├── lib/
│   ├── anthropic.ts                      # Anthropic client + system prompt
│   └── runway.ts                         # Runway API wrappers (image/text-to-video)
└── types/index.ts                        # Shared TypeScript types
```

## How It Works

```
1. User uploads character image (resized client-side to ≤1024px)
2. User fills in scene description, style, camera motion, duration
3. POST /api/generate-prompt
   └── Claude Opus reads scene details and writes an optimized Runway prompt
4. POST /api/generate-video
   └── Sends character image + prompt to Runway Gen-3 Alpha Turbo
   └── Returns a task ID
5. GET /api/video-status/:taskId  (polled every 5 seconds)
   └── When SUCCEEDED → returns video URL
6. Video plays in-browser, available to download
```

## Environment Variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude |
| `RUNWAY_API_KEY` | Runway ML API key for video generation |

## Deployment

Deploy to Vercel in one command:

```bash
vercel --prod
```

Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

> Runway video generation can take 30–90 seconds. Vercel's default function timeout is 10s on the Hobby plan — upgrade to Pro or use a longer timeout for the `/api/generate-video` route.

## License

MIT
