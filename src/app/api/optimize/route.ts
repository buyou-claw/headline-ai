import { NextRequest, NextResponse } from 'next/server';
import { generateHeadlineVariations } from '@/lib/minimax';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { headline, count = 5 } = body;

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

    const variations = await generateHeadlineVariations(headline.trim(), Math.min(count, 10));

    return NextResponse.json({
      original: headline,
      variations,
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
