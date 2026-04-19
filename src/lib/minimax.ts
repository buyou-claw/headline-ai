const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_BASE_URL = 'https://api.minimaxi.com/v1';

interface MiniMaxResponse {
  choices?: Array<{
    message: {
      content: string;
    };
  }>;
  error?: {
    message: string;
    code: string;
  };
}

export interface HeadlineVariation {
  headline: string;
  score: number;
  reason: string;
}

export async function generateHeadlineVariations(
  originalHeadline: string,
  count: number = 5
): Promise<HeadlineVariation[]> {
  // Try MiniMax API first
  try {
    const variations = await callMiniMaxAPI(originalHeadline, count);
    if (variations.length > 0) {
      return variations;
    }
  } catch (error) {
    console.error('MiniMax API failed, using fallback:', error);
  }

  // Fallback to local generation
  return generateCreativeVariations(originalHeadline, count);
}

async function callMiniMaxAPI(
  originalHeadline: string,
  count: number
): Promise<HeadlineVariation[]> {
  const prompt = `You are an expert copywriter specializing in viral headlines.

Generate ${count} variations of the following headline. Each variation should:
1. Be compelling and click-worthy
2. Have a different angle/approach than the original
3. Be suitable for a blog post, social media, or marketing copy

Original headline: "${originalHeadline}"

For each variation, provide:
- The headline itself
- A quality score (1-100)
- One sentence explaining why it works

Return your response as a JSON array with this exact format:
[
  {"headline": "variation 1", "score": 85, "reason": "why it works"},
  {"headline": "variation 2", "score": 72, "reason": "why it works"}
]

Only return valid JSON, no markdown formatting or explanation.`;

  const response = await fetch(`${MINIMAX_BASE_URL}/text/chatcompletion_v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'MiniMax-M2.7-highspeed',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('MiniMax API error:', response.status, errorData);
    throw new Error(`MiniMax API error: ${response.status}`);
  }

  const data: MiniMaxResponse = await response.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('No content in response');
  }

  // Parse JSON from response
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Could not parse variations from response');
  }

  return JSON.parse(jsonMatch[0]) as HeadlineVariation[];
}

function generateCreativeVariations(
  originalHeadline: string,
  count: number
): HeadlineVariation[] {
  // Clean and analyze the headline
  const cleaned = originalHeadline.trim();
  const hasHowTo = /^how to\s+/i.test(cleaned);
  const hasNumber = /\d+/.test(cleaned);
  const hasQuestion = /\?$/.test(cleaned);
  const isListicle = /^\d+[\s]/.test(cleaned);
  const hasWhy = /^why\s+/i.test(cleaned);
  const hasWhat = /^what\s+/i.test(cleaned);

  // Extract the main subject (everything after "how to", "why", etc.)
  const subject = cleaned
    .replace(/^(how to\s+|why\s+|what\s+|the\s+|a\s+|an\s+)/i, '')
    .replace(/[^\w\s]/g, '')
    .trim();

  const variations: HeadlineVariation[] = [];

  // Strategy 1: Add urgency with time-based opener
  if (!cleaned.includes('Now ') && !cleaned.includes('Today ')) {
    variations.push({
      headline: `Now: ${cleaned}`,
      score: 72,
      reason: 'Urgency cue triggers immediate attention',
    });
  }

  // Strategy 2: Curiosity gap with "what nobody tells you"
  if (!cleaned.includes('Nobody Tells') && !cleaned.includes('Secret')) {
    variations.push({
      headline: `${cleaned}: What Nobody Tells You`,
      score: 75,
      reason: 'Curiosity gap creates psychological tension',
    });
  }

  // Strategy 3: Transform "How to" into benefit-led
  if (hasHowTo) {
    const rest = cleaned.replace(/^how to\s+/i, '');
    const restLower = rest.toLowerCase();
    variations.push({
      headline: `The Ultimate Guide to ${restLower}`,
      score: 78,
      reason: 'Comprehensive guide framing promises complete value',
    });
    variations.push({
      headline: `${rest} — Here's How in 3 Steps`,
      score: 76,
      reason: 'Step structure suggests easy implementation',
    });
  }

  // Strategy 4: Challenge assumption with "Think Again"
  if (!cleaned.includes('Think Again') && !hasWhy) {
    variations.push({
      headline: `Think ${cleaned.split(' ').slice(0, 4).join(' ')}? Think Again.`,
      score: 77,
      reason: 'Challenge angle triggers cognitive engagement',
    });
  }

  // Strategy 5: Numbered list transformation
  if (!isListicle && !hasNumber && subject) {
    variations.push({
      headline: `7 Ways to ${subject.split(' ').slice(0, 5).join(' ')}`,
      score: 80,
      reason: 'Numbers perform exceptionally in social feeds',
    });
  }

  // Strategy 6: Year-based urgency
  if (!cleaned.includes('2026') && !cleaned.includes('2025')) {
    variations.push({
      headline: `${cleaned} (2026 Edition)`,
      score: 71,
      reason: 'Year specificity increases perceived relevance',
    });
  }

  // Strategy 7: "The secret" transformation
  if (!cleaned.includes('Secret') && !cleaned.includes('Finally')) {
    variations.push({
      headline: `The Secret to ${subject.split(' ').slice(0, 4).join(' ')}`,
      score: 76,
      reason: 'Secret angle promises exclusive value',
    });
  }

  // Strategy 8: Question transformation
  if (!hasQuestion && !isListicle) {
    variations.push({
      headline: `Ready to ${subject.split(' ').slice(0, 4).join(' ')}?`,
      score: 73,
      reason: 'Question engages reader mentally',
    });
  }

  // Strategy 9: Social proof
  if (!cleaned.includes('According to') && !cleaned.includes('Study') && !cleaned.includes('People')) {
    variations.push({
      headline: `${subject.split(' ')[0] || 'This'}: What 10,000+ People Learned`,
      score: 74,
      reason: 'Social proof builds credibility',
    });
  }

  // Strategy 10: "Finally" revelation
  if (!cleaned.includes('Finally') && !hasWhy) {
    variations.push({
      headline: `Finally: ${cleaned.replace(/^(how to\s+|the\s+)/i, '')}`,
      score: 75,
      reason: 'Revelation angle creates aha moment',
    });
  }

  // Ensure we have at least 5 variations
  if (variations.length < 5) {
    variations.push(
      {
        headline: `${cleaned.split(' ')[0] || 'This'} Hacks That Actually Work`,
        score: 74,
        reason: 'Hack framing suggests clever shortcuts',
      },
      {
        headline: `Why ${subject.split(' ')[0] || 'This'} Changes Everything`,
        score: 73,
        reason: 'Sweeping claim creates intrigue',
      }
    );
  }

  // Shuffle and return the requested count
  const shuffled = variations.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
