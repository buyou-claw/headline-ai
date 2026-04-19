import { NextRequest, NextResponse } from 'next/server';
import { generateHeadlineVariations } from '@/lib/minimax';

export const runtime = 'edge';

// Simple in-memory rate limiting (per-IP, resets on cold start)
// For production, use KV like Upstash or Cloudflare KV
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const FREE_LIMIT = 5;
const WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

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

  // Reset if window expired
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

function incrementCount(ip: string): void {
  const record = requestCounts.get(ip);
  if (record) {
    record.count++;
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIP(request);
  const rateLimit = isRateLimited(ip);

  if (rateLimit.limited) {
    return NextResponse.json(
      {
        error: 'Free limit reached. Upgrade to Pro for unlimited headlines.',
        remaining: 0,
        resetAt: new Date(rateLimit.resetAt).toISOString(),
      },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)) } }
    );
  }

  try {
    const body = await request.json();
    const { headline, count = 5, platform = 'general' } = body;

    if (!headline || typeof headline !== 'string') {
      return NextResponse.json(
        { error: 'headline is required' },
        { status: 400 }
      );
    }

    if (headline.length > 200) {
      return NextResponse.json(
        { error: 'headline must be under 200 characters' },
        { status: 400 }
      );
    }

    // Validate platform
    const validPlatforms = ['general', 'twitter', 'linkedin', 'youtube', 'xiaohongshu', 'blog'];
    if (!validPlatforms.includes(platform)) {
      return NextResponse.json(
        { error: 'Invalid platform. Use: general, twitter, linkedin, youtube, xiaohongshu, blog' },
        { status: 400 }
      );
    }

    incrementCount(ip);
    const variations = await generateHeadlineVariations(headline.trim(), Math.min(count, 10), platform);

    return NextResponse.json({
      original: headline,
      variations,
      platform,
      remaining: rateLimit.remaining - 1,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Optimize API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate variations. Please try again.' },
      { status: 500 }
    );
  }
}
