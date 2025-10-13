# Creator Studio — On Demand

A one-page Next.js (App Router, TypeScript) dashboard that, on Run:

- Calls Perplexity to generate 10 ideas
- Expands each idea into a 45–60s faceless script (Perplexity)
- Generates YouTube Shorts metadata per script (OpenAI GPT-4o-mini)
- Calls Veo 3 (Gemini) to create 9:16 vertical videos (first 3 by default)
- Streams live status via polling and provides .mp4 download links

## Tech
- Next.js 14+ (App Router) + TypeScript
- Tailwind CSS v4 (utility classes in `app/globals.css`)
- Minimal shadcn-like UI primitives (Button, Card, Badge, Progress, Toast)
- Server Actions-style route handlers in `/app/api/*`
- In-memory job store + `outputs/` folder for videos
- Client polls `/api/status?id=` every 1.5s

## Environment
Create `.env.local` with:

```
PERPLEXITY_API_KEY=ppx-...
OPENAI_API_KEY=...
GEMINI_API_KEY=...
# Optional: override base URLs
# PERPLEXITY_BASE_URL=https://api.perplexity.ai
# OPENAI_BASE_URL=https://api.openai.com/v1
# GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
```

Keys are server-only, used inside `/lib/clients/*`.

## Run
```
npm install
npm run dev
```
Open http://localhost:3000 and click Run.

## Endpoints
- POST `/api/run` → creates a job and starts the pipeline
- GET `/api/status?id=...` → job status JSON
- GET `/api/download?jobId=...&file=...` → serves `outputs/*.mp4`
- GET `/api/health` → `{ ok: true }`

## Outputs
Generated videos are saved to `outputs/`. When Gemini is not available, a tiny placeholder mp4 is written so the flow remains demonstrable.

## Config
Adjust defaults in `/app/api/run/route.ts`:
- `maxVideos` (default 3, cap 5)
- `veoModel` (`veo-3.0-fast-generate-001`)
- `resolution` (`720p` or `1080p`)
- `aspectRatio` (`9:16`)

## Notes
- Light in-memory rate limiting on `/api/run`
- Graceful error capture per stage; pipeline halts on error
- No persistence; restart clears jobs
