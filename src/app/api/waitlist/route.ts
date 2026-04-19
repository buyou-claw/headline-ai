import { NextRequest, NextResponse } from 'next/server';

const waitlist: Set<string> = new Set();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (waitlist.has(normalizedEmail)) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 200 }
      );
    }

    waitlist.add(normalizedEmail);

    console.log(`[Waitlist] New signup: ${normalizedEmail} (total: ${waitlist.size})`);

    return NextResponse.json(
      { message: 'Successfully joined waitlist', total: waitlist.size },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { count: waitlist.size },
    { status: 200 }
  );
}