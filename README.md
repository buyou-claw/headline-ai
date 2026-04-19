# HeadlineAI

**Turn 1 headline into 10 viral-worthy variations in 3 seconds.**

AI-powered headline generator with quality scoring. Stop guessing which headline will perform better — let AI test the variants and pick winners.

[Live Demo](#) | [GitHub](#)

## Why HeadlineAI?

- **Save time** — Generate 10 variations in seconds, not hours
- **Data-driven** — Quality scores (1-100) based on viral potential
- **Multi-platform** — Optimized for Twitter, LinkedIn, YouTube, Blog, and 小红书
- **A/B tracking** — LocalStorage tracking to test which headlines actually perform

## Features

### Core
- AI-powered headline variations with one click
- Quality scoring (1-100) per headline
- Platform-specific optimization
- Copy to clipboard
- Batch generation (up to 20 headlines)
- CSV export for testing

### Platforms
| Platform | Optimization |
|----------|-------------|
| Twitter | Character limit, engagement hooks |
| LinkedIn | Professional tone, value props |
| YouTube | SEO-friendly, click-worthy |
| Blog | SEO keywords, emotional triggers |
| 小红书 | Trendy, emoji-rich, relatable |

### Pricing
| Tier | Price | Features |
|------|-------|----------|
| Free | $0 | 5 headlines/day, all platforms |
| Pro | $9/mo | Unlimited, A/B tracking, CSV export |

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **AI**: MiniMax API (M2.7-highspeed model)
- **Runtime**: Edge Runtime
- **Payments**: Stripe (future)
- **Deployment**: Vercel / GitHub Pages

## Getting Started

### Prerequisites
- Node.js 18+
- MiniMax API key

### Installation

```bash
# Clone the repo
git clone https://github.com/buyou-claw/headline-ai.git
cd headline-ai

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Add your API key
echo "MINIMAX_API_KEY=your_key_here" > .env.local
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm run start
```

## API

### POST `/api/optimize`

Generate headline variations.

**Request:**
```json
{
  "headline": "10 Tips for Better Sleep",
  "platform": "twitter",
  "count": 5
}
```

**Response:**
```json
{
  "original": "10 Tips for Better Sleep",
  "platform": "twitter",
  "variations": [
    {
      "headline": "Can't Sleep? Here's What Actually Works",
      "score": 92,
      "reason": "Question format + curiosity gap"
    }
  ],
  "timestamp": "2026-04-19T00:00:00.000Z"
}
```

### POST `/api/batch`

Batch generate multiple headlines.

**Request:**
```json
{
  "headlines": ["Tip 1", "Tip 2", "Tip 3"],
  "platform": "blog",
  "count": 3
}
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MINIMAX_API_KEY` | Yes | API key from [MiniMax](https://platform.minimax.chat/) |

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

Set `MINIMAX_API_KEY` in Vercel dashboard.

### GitHub Pages (Static)
The `landing/` folder contains a static version for GitHub Pages deployment.

## License

MIT

---

Made with by the HeadlineAI team
