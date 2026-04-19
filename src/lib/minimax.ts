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
  count: number = 5,
  platform: string = 'general'
): Promise<HeadlineVariation[]> {
  // Try MiniMax API first
  try {
    const variations = await callMiniMaxAPI(originalHeadline, count, platform);
    if (variations.length > 0) {
      return variations;
    }
  } catch (error) {
    console.error('MiniMax API failed, using fallback:', error);
  }

  // Fallback to local generation
  return generateCreativeVariations(originalHeadline, count, platform);
}

async function callMiniMaxAPI(
  originalHeadline: string,
  count: number,
  platform: string = 'general'
): Promise<HeadlineVariation[]> {
  const platformContext = getPlatformContext(platform);

  const prompt = `You are an expert copywriter specializing in viral headlines for ${platformContext.name}.

Generate ${count} variations of the following headline optimized for ${platformContext.name}. Each variation should:
1. Be compelling and click-worthy
2. Have a different angle/approach than the original
3. Follow ${platformContext.name} best practices: ${platformContext.guidelines}

Original headline: "${originalHeadline}"

For each variation, provide:
- The headline itself (${platformContext.lengthHint})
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

function getPlatformContext(platform: string): { name: string; guidelines: string; lengthHint: string } {
  const contexts: Record<string, { name: string; guidelines: string; lengthHint: string }> = {
    general: {
      name: 'blog posts and marketing content',
      guidelines: 'Be compelling, benefit-driven, and curiosity-inducing. Use power words and emotional triggers.',
      lengthHint: 'Under 60 characters for SEO, up to 90 for social'
    },
    twitter: {
      name: 'Twitter/X posts',
      guidelines: 'Be concise and punchy. Use hooks, abbreviations, and emojis sparingly. Start with a strong opener.',
      lengthHint: 'Under 100 characters, hooks work best'
    },
    linkedin: {
      name: 'LinkedIn posts and articles',
      guidelines: 'Be professional yet engaging. Use industry-specific language. Benefit-driven with subtle humble bragging.',
      lengthHint: 'Under 150 characters for feed, up to 3000 for articles'
    },
    youtube: {
      name: 'YouTube video titles',
      guidelines: 'Use curiosity gaps, numbers, and strong adjectives. Power words like "mind-blowing", "essential", "secret".',
      lengthHint: 'Under 50 characters, front-load keywords'
    },
    xiaohongshu: {
      name: '小红书 (Xiaohongshu/RED) posts',
      guidelines: 'Use Chinese trends, emoji, and relatable hooks. Be conversational, authentic, with practical value.',
      lengthHint: 'Under 100 characters, emoji enhance visibility'
    },
    blog: {
      name: 'blog posts and articles',
      guidelines: 'SEO-optimized with power words. Benefit-clear, curiosity-inducing, and click-worthy.',
      lengthHint: 'Under 60 characters for SEO, clear benefit statement'
    }
  };
  return contexts[platform] || contexts.general;
}

// Heuristic scoring based on headline characteristics
function calculateHeuristicScore(headline: string, platform: string): number {
  let score = 65; // Base score
  const lower = headline.toLowerCase();

  // Power words boost score
  const powerWords = ['ultimate', 'essential', 'secret', 'proven', 'guaranteed', 'exclusive', 'free', 'new', 'now', 'today'];
  const hasPowerWord = powerWords.some(w => lower.includes(w));
  if (hasPowerWord) score += 8;

  // Numbers perform well
  if (/\d+/.test(headline)) score += 7;

  // Questions engage
  if (headline.includes('?')) score += 5;

  // "How to" is a strong pattern
  if (/^how to\s+/i.test(headline)) score += 6;

  // "Why" questions work
  if (/^why\s+/i.test(headline)) score += 6;

  // Negative triggers (shouldn't, don't, never) can work
  if (/\b(shouldn't|don't|never|stop)\b/i.test(headline)) score += 4;

  // Platform-specific adjustments
  if (platform === 'twitter' && headline.length <= 70) score += 5;
  if (platform === 'youtube' && headline.length <= 50) score += 5;
  if (platform === 'xiaohongshu' && /\p{Emoji}/u.test(headline)) score += 5;

  return Math.min(90, Math.max(50, score));
}

function generateCreativeVariations(
  originalHeadline: string,
  count: number,
  platform: string = 'general'
): HeadlineVariation[] {
  // Clean and analyze the headline
  const cleaned = originalHeadline.trim();
  const hasHowTo = /^how to\s+/i.test(cleaned);
  const hasNumber = /\d+/.test(cleaned);
  const hasQuestion = /\?$/.test(cleaned);
  const isListicle = /^\d+[\s]/.test(cleaned);
  const hasWhy = /^why\s+/i.test(cleaned);

  // Extract the main subject (everything after "how to", "why", etc.)
  const subject = cleaned
    .replace(/^(how to\s+|why\s+|what\s+|the\s+|a\s+|an\s+)/i, '')
    .replace(/[^\w\s]/g, '')
    .trim();

  const variations: HeadlineVariation[] = [];

  // Platform-specific transformations
  const baseScore = calculateHeuristicScore(cleaned, platform);
  if (platform === 'twitter') {
    // Twitter-specific: shorter, punchier
    if (cleaned.length > 40) {
      variations.push({
        headline: `${cleaned.split(' ').slice(0, 6).join(' ')}...`,
        score: Math.min(85, baseScore + 8),
        reason: 'Truncated for Twitter attention span',
      });
    }
    if (!cleaned.startsWith('RT ') && !cleaned.includes('🔥')) {
      variations.push({
        headline: `🔥 ${cleaned}`,
        score: Math.min(85, baseScore + 6),
        reason: 'Fire emoji triggers engagement',
      });
    }
    if (!hasQuestion) {
      variations.push({
        headline: `${cleaned} ${subject ? `(${subject.split(' ')[0]})` : ''}`,
        score: Math.min(85, baseScore + 5),
        reason: 'Parenthetical adds context',
      });
    }
  } else if (platform === 'xiaohongshu') {
    // Xiaohongshu: emoji-heavy, relatable
    if (!cleaned.includes('✨')) {
      variations.push({
        headline: `✨${cleaned}`,
        score: Math.min(85, baseScore + 8),
        reason: 'Sparkle emoji resonates with RED culture',
      });
    }
    if (subject) {
      variations.push({
        headline: `${subject.split(' ')[0] || cleaned}｜真的绝！`,
        score: Math.min(85, baseScore + 7),
        reason: 'Chinese phrase boosts relatability',
      });
    }
    variations.push({
      headline: `${cleaned}｜建议收藏💫`,
      score: Math.min(85, baseScore + 10),
      reason: 'Save & bookmark framing works on RED',
    });
  } else if (platform === 'linkedin') {
    // LinkedIn: professional but engaging
    if (!cleaned.includes('I Learned') && !cleaned.includes("Here's")) {
      variations.push({
        headline: `I learned: ${cleaned}`,
        score: Math.min(85, baseScore + 8),
        reason: 'Personal insight angle performs well on LinkedIn',
      });
    }
    if (subject) {
      variations.push({
        headline: `${subject.split(' ')[0] || cleaned}: A Thread`,
        score: Math.min(85, baseScore + 6),
        reason: 'Thread framing signals valuable content',
      });
    }
  } else if (platform === 'youtube') {
    // YouTube: SEO-focused with hooks
    if (!isListicle && !hasNumber) {
      variations.push({
        headline: `${subject || cleaned} (You Won't Believe #${Math.floor(Math.random() * 3) + 1})`,
        score: Math.min(85, baseScore + 12),
        reason: 'Numbered curiosity hook works on YouTube',
      });
    }
    if (!cleaned.includes('Mind-Blowing')) {
      variations.push({
        headline: `Mind-Blowing: ${cleaned}`,
        score: Math.min(85, baseScore + 10),
        reason: 'Adjective hook grabs attention in search',
      });
    }
    if (!cleaned.includes('2026')) {
      variations.push({
        headline: `${cleaned} (2026)`,
        score: Math.min(85, baseScore + 5),
        reason: 'Year tagging increases freshness signal',
      });
    }
  }

  // Strategy 1: Add urgency with time-based opener
  if (!cleaned.includes('Now ') && !cleaned.includes('Today ')) {
    const baseScore = calculateHeuristicScore(cleaned, platform);
    variations.push({
      headline: `Now: ${cleaned}`,
      score: Math.min(85, baseScore + 5),
      reason: 'Urgency cue triggers immediate attention',
    });
  }

  // Strategy 2: Curiosity gap with "what nobody tells you"
  if (!cleaned.includes('Nobody Tells') && !cleaned.includes('Secret')) {
    variations.push({
      headline: `${cleaned}: What Nobody Tells You`,
      score: Math.min(85, baseScore + 10),
      reason: 'Curiosity gap creates psychological tension',
    });
  }

  // Strategy 3: Transform "How to" into benefit-led
  if (hasHowTo) {
    const rest = cleaned.replace(/^how to\s+/i, '');
    const restLower = rest.toLowerCase();
    variations.push({
      headline: `The Ultimate Guide to ${restLower}`,
      score: Math.min(85, baseScore + 12),
      reason: 'Comprehensive guide framing promises complete value',
    });
    variations.push({
      headline: `${rest} — Here's How in 3 Steps`,
      score: Math.min(85, baseScore + 10),
      reason: 'Step structure suggests easy implementation',
    });
  }

  // Strategy 4: Challenge assumption with "Think Again"
  if (!cleaned.includes('Think Again') && !hasWhy) {
    variations.push({
      headline: `Think ${cleaned.split(' ').slice(0, 4).join(' ')}? Think Again.`,
      score: Math.min(85, baseScore + 10),
      reason: 'Challenge angle triggers cognitive engagement',
    });
  }

  // Strategy 5: Numbered list transformation
  if (!isListicle && !hasNumber && subject) {
    variations.push({
      headline: `7 Ways to ${subject.split(' ').slice(0, 5).join(' ')}`,
      score: Math.min(85, baseScore + 14),
      reason: 'Numbers perform exceptionally in social feeds',
    });
  }

  // Strategy 6: Year-based urgency
  if (!cleaned.includes('2026') && !cleaned.includes('2025')) {
    variations.push({
      headline: `${cleaned} (2026 Edition)`,
      score: Math.min(85, baseScore + 4),
      reason: 'Year specificity increases perceived relevance',
    });
  }

  // Strategy 7: "The secret" transformation
  if (!cleaned.includes('Secret') && !cleaned.includes('Finally')) {
    variations.push({
      headline: `The Secret to ${subject.split(' ').slice(0, 4).join(' ')}`,
      score: Math.min(85, baseScore + 10),
      reason: 'Secret angle promises exclusive value',
    });
  }

  // Strategy 8: Question transformation
  if (!hasQuestion && !isListicle) {
    variations.push({
      headline: `Ready to ${subject.split(' ').slice(0, 4).join(' ')}?`,
      score: Math.min(85, baseScore + 6),
      reason: 'Question engages reader mentally',
    });
  }

  // Strategy 9: Social proof
  if (!cleaned.includes('According to') && !cleaned.includes('Study') && !cleaned.includes('People')) {
    variations.push({
      headline: `${subject.split(' ')[0] || 'This'}: What 10,000+ People Learned`,
      score: Math.min(85, baseScore + 8),
      reason: 'Social proof builds credibility',
    });
  }

  // Strategy 10: "Finally" revelation
  if (!cleaned.includes('Finally') && !hasWhy) {
    variations.push({
      headline: `Finally: ${cleaned.replace(/^(how to\s+|the\s+)/i, '')}`,
      score: Math.min(85, baseScore + 8),
      reason: 'Revelation angle creates aha moment',
    });
  }

  // Ensure we have at least 5 variations
  if (variations.length < 5) {
    variations.push(
      {
        headline: `${cleaned.split(' ')[0] || 'This'} Hacks That Actually Work`,
        score: Math.min(85, baseScore + 8),
        reason: 'Hack framing suggests clever shortcuts',
      },
      {
        headline: `Why ${subject.split(' ')[0] || 'This'} Changes Everything`,
        score: Math.min(85, baseScore + 6),
        reason: 'Sweeping claim creates intrigue',
      }
    );
  }

  // Shuffle and return the requested count
  const shuffled = variations.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
