# HeadlineAI

AI-powered headline/viral title generator. Transform one headline into 10 click-worthy variations.

## Features

- Input any headline → get 5 AI-powered variations with quality scores
- One-click copy to clipboard
- Dark themed UI
- Free tier: 5 generations/day
- Pro tier: $9/month unlimited

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- MiniMax API (M2.7-highspeed model)
- Edge Runtime
- GitHub Actions + Vercel deployment

## Environment Variables

```bash
MINIMAX_API_KEY=your_api_key_here
```

Get your MiniMax API key from https://platform.minimax.chat/

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

Deployed automatically via GitHub Actions when pushing to `main`.

Required GitHub secret: `VERCEL_TOKEN`

## API

POST `/api/optimize`

```json
{
  "headline": "Your headline here",
  "count": 5
}
```

Response:
```json
{
  "original": "Your headline here",
  "variations": [
    {"headline": "...", "score": 85, "reason": "..."}
  ],
  "timestamp": "2026-04-19T00:00:00.000Z"
}
```
