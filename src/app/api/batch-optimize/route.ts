import { NextRequest, NextResponse } from 'next/server';
import { generateHeadlineVariations } from '@/lib/minimax';

export const runtime = 'edge';

const requestCounts = new Map<string, { count: number; resetAt: number }>();
const FREE_LIMIT = 5;
const BATCH_FREE_LIMIT = 2; // Free users can batch up to 2 headlines
const MAX_BATCH_SIZE = 20;
const WINDOW_MS = 24 * 60 * 60 * 1000;

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(ip: string): { limited: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetAt) {
    const resetAt = now + WINDOW_MS;
    requestCounts.set(ip, { count: 0, resetAt });
    return { limited: false, remaining: FREE_LIMIT, resetAt };
  }

  if (record.count >= FREE_LIMIT) {
    return { limited: true, remaining: 0, resetAt: record.resetAt };
  }

  return { limited: false, remaining: FREE_LIMIT - record.count, resetAt: record.resetAt };
}

function incrementCount(ip: string, batchSize: number = 1): void {
  const record = requestCounts.get(ip);
  if (record) {
    record.count += batchSize;
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const rateLimit = isRateLimited(ip);

  try {
    const body = await request.json();
    const { headlines, count = 5, platform = 'general' } = body;

    if (!headlines || !Array.isArray(headlines)) {
      return NextResponse.json(
        { error: 'headlines array is required' },
        { status: 400 }
      );
    }

    if (headlines.length === 0) {
      return NextResponse.json(
        { error: 'headlines array cannot be empty' },
        { status: 400 }
      );
    }

    if (headlines.length > MAX_BATCH_SIZE) {
      return NextResponse.json(
        { error: `Maximum batch size is ${MAX_BATCH_SIZE} headlines` },
        { status: 400 }
      );
    }

    // Validate all headlines
    for (const headline of headlines) {
      if (typeof headline !== 'string' || headline.trim().length === 0) {
        return NextResponse.json(
          { error: 'All headlines must be non-empty strings' },
          { status: 400 }
        );
      }
      if (headline.length > 200) {
        return NextResponse.json(
          { error: 'Each headline must be under 200 characters' },
          { status: 400 }
        );
      }
    }

    // Validate platform
    const validPlatforms = ['general', 'twitter', 'linkedin', 'youtube', 'xiaohongshu', 'blog'];
    if (!validPlatforms.includes(platform)) {
      return NextResponse.json(
        { error: 'Invalid platform' },
        { status: 400 }
      );
    }

    // Rate limit check (batch counts as multiple requests for free tier)
    if (rateLimit.limited) {
      return NextResponse.json(
        {
          error: 'Free limit reached. Upgrade to Pro for unlimited headlines.',
          remaining: 0,
          resetAt: new Date(rateLimit.resetAt).toISOString(),
        },
        { status: 429 }
      );
    }

    // Check if batch would exceed free limit
    if (headlines.length > rateLimit.remaining && rateLimit.remaining > 0) {
      return NextResponse.json(
        {
          error: `Free tier allows up to ${BATCH_FREE_LIMIT} headlines per batch. You have ${rateLimit.remaining} requests remaining. Upgrade to Pro for unlimited.`,
          remaining: rateLimit.remaining,
          required: headlines.length,
        },
        { status: 429 }
      );
    }

    incrementCount(ip, headlines.length);

    // Process all headlines
    const results = await Promise.all(
      headlines.map(async (headline: string) => {
        try {
          const variations = await generateHeadlineVariations(headline.trim(), Math.min(count, 10), platform);
          return {
            original: headline.trim(),
            variations,
            error: null,
          };
        } catch (error) {
          console.error(`Error processing headline: ${headline}`, error);
          return {
            original: headline.trim(),
            variations: [],
            error: error instanceof Error ? error.message : 'Failed to generate variations',
          };
        }
      })
    );

    const successfulCount = results.filter(r => !r.error).length;

    return NextResponse.json({
      results,
      platform,
      totalHeadlines: headlines.length,
      successfulHeadlines: successfulCount,
      failedHeadlines: headlines.length - successfulCount,
      remaining: Math.max(0, rateLimit.remaining - headlines.length),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Batch optimize API error:', error);
    return NextResponse.json(
      { error: 'Failed to process batch. Please try again.' },
      { status: 500 }
    );
  }
}