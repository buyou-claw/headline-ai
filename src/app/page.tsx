'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

interface HeadlineVariation {
  headline: string;
  score: number;
  reason: string;
}

interface BatchResult {
  original: string;
  variations: HeadlineVariation[];
  error?: string;
}

type Platform = 'general' | 'twitter' | 'linkedin' | 'youtube' | 'xiaohongshu' | 'blog';
type InputMode = 'single' | 'batch';

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: 'general', label: 'Blog/General' },
  { value: 'twitter', label: 'Twitter/X' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'xiaohongshu', label: '小红书' },
  { value: 'blog', label: 'Blog Post' },
];

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? '#22c55e' : score >= 70 ? '#eab308' : '#ef4444';
  return (
    <span className={styles.scoreBadge} style={{ backgroundColor: color }}>
      {score}
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button className={styles.copyButton} onClick={handleCopy}>
      {copied ? '✓' : 'Copy'}
    </button>
  );
}

function ExportButton({ results }: { results: BatchResult | BatchResult[] }) {
  const handleExport = () => {
    const items = Array.isArray(results) ? results : [results];
    const rows = [['Original Headline', 'Variations', 'Score', 'Reason']];

    items.forEach((item) => {
      if (item.error) {
        rows.push([item.original, '', '', item.error]);
      } else {
        item.variations.forEach((v, i) => {
          rows.push([
            i === 0 ? item.original : '',
            v.headline,
            v.score.toString(),
            v.reason,
          ]);
        });
      }
    });

    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'headline-variations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button className={styles.exportButton} onClick={handleExport}>
      Export CSV
    </button>
  );
}

export default function Home() {
  const [headline, setHeadline] = useState('');
  const [variations, setVariations] = useState<HeadlineVariation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usageCount, setUsageCount] = useState(0);
  const [hasSeenBanner, setHasSeenBanner] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hasSeenBanner') === 'true';
    }
    return false;
  });
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [platform, setPlatform] = useState<Platform>('general');
  const [inputMode, setInputMode] = useState<InputMode>('single');
  const [batchHeadlines, setBatchHeadlines] = useState('');
  const [batchResults, setBatchResults] = useState<BatchResult[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);

  const handleGetPro = useCallback(async () => {
    setIsLoadingCheckout(true);
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: 'price_pro_monthly' }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Unable to start checkout. Please try again.');
      }
    } catch {
      alert('Unable to start checkout. Please try again.');
    } finally {
      setIsLoadingCheckout(false);
    }
  }, []);

  const handleOptimize = useCallback(async () => {
    if (!headline.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline, count: 5, platform }),
      });

      if (!response.ok) {
        const data = await response.json();
        if (response.status === 429) {
          throw new Error(data.error || 'Free limit reached. Please upgrade to Pro.');
        }
        throw new Error(data.error || 'Failed to generate variations');
      }

      const data = await response.json();
      setVariations(data.variations);
      setUsageCount((prev) => prev + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [headline, platform]);

  const handleBatchOptimize = useCallback(async () => {
    const lines = batchHeadlines.split('\n').filter(line => line.trim().length > 0);
    if (lines.length === 0) return;

    setBatchLoading(true);
    setBatchError(null);

    try {
      const response = await fetch('/api/batch-optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headlines: lines, count: 5, platform }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(data.error || 'Free limit reached. Please upgrade to Pro.');
        }
        throw new Error(data.error || 'Failed to generate variations');
      }

      setBatchResults(data.results);
      setUsageCount((prev) => prev + lines.length);
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBatchLoading(false);
    }
  }, [batchHeadlines, platform]);

  // Show banner after 4 free uses (so they see it before their 5th/last free generation)
  useEffect(() => {
    if (usageCount >= 4 && !hasSeenBanner) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasSeenBanner(true);
      localStorage.setItem('hasSeenBanner', 'true');
    }
  }, [usageCount, hasSeenBanner]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>H</span>
          <span>HeadlineAI</span>
        </div>
        <nav className={styles.nav}>
          <Link href="/ab-test">A/B Test</Link>
          <a href="#pricing">Pricing</a>
          <a href="#examples">Examples</a>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.title}>
            Turn One Headline Into{' '}
            <span className={styles.highlight}>10 Viral Variations</span>
          </h1>
          <p className={styles.subtitle}>
            AI-powered headline optimization used by 10,000+ content creators.
            Get click-worthy headlines in seconds.
          </p>

          <div className={styles.inputSection}>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                className={styles.input}
                placeholder="Enter your headline..."
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleOptimize()}
                maxLength={200}
              />
              <button
                className={styles.optimizeButton}
                onClick={handleOptimize}
                disabled={loading || !headline.trim()}
              >
                {loading ? (
                  <span className={styles.spinner} />
                ) : (
                  'Optimize'
                )}
              </button>
            </div>
            <p className={styles.inputHint}>
              {headline.length}/200 characters
            </p>

            <div className={styles.modeToggle}>
              <button
                className={`${styles.modeButton} ${inputMode === 'single' ? styles.modeButtonActive : ''}`}
                onClick={() => setInputMode('single')}
                type="button"
              >
                Single Headline
              </button>
              <button
                className={`${styles.modeButton} ${inputMode === 'batch' ? styles.modeButtonActive : ''}`}
                onClick={() => setInputMode('batch')}
                type="button"
              >
                Batch Mode
              </button>
            </div>

            {inputMode === 'batch' ? (
              <div className={styles.batchInput}>
                <textarea
                  className={styles.batchTextarea}
                  placeholder="Enter headlines (one per line)...
10 Tips for Better Sleep
How to Save Money Fast
Why You Should Learn to Code"
                  value={batchHeadlines}
                  onChange={(e) => setBatchHeadlines(e.target.value)}
                  rows={6}
                />
                <p className={styles.batchHint}>
                  {batchHeadlines.split('\n').filter(l => l.trim()).length} headlines entered
                </p>
                <button
                  className={styles.optimizeButton}
                  onClick={handleBatchOptimize}
                  disabled={batchLoading || batchHeadlines.trim().split('\n').filter(l => l.trim()).length === 0}
                >
                  {batchLoading ? (
                    <span className={styles.spinner} />
                  ) : (
                    `Generate All (${batchHeadlines.split('\n').filter(l => l.trim()).length})`
                  )}
                </button>
              </div>
            ) : null}

            <div className={styles.platformSelector}>
              <span className={styles.platformLabel}>Platform:</span>
              <div className={styles.platformButtons}>
                {PLATFORMS.map((p) => (
                  <button
                    key={p.value}
                    className={`${styles.platformButton} ${platform === p.value ? styles.platformButtonActive : ''}`}
                    onClick={() => setPlatform(p.value)}
                    type="button"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          {batchError && (
            <div className={styles.error}>
              {batchError}
            </div>
          )}
        </section>

        {variations.length > 0 && (
          <section className={styles.results}>
            <div className={styles.resultsHeader}>
              <h2 className={styles.resultsTitle}>
                <span className={styles.checkmark}>✓</span>
                Your Headline Variations
              </h2>
              <ExportButton results={{ original: headline, variations }} />
            </div>
            <div className={styles.variationsList}>
              {variations.map((v, i) => (
                <div key={i} className={styles.variationCard}>
                  <div className={styles.variationHeader}>
                    <ScoreBadge score={v.score} />
                    <CopyButton text={v.headline} />
                  </div>
                  <p className={styles.variationHeadline}>{v.headline}</p>
                  <p className={styles.variationReason}>{v.reason}</p>
                </div>
              ))}
            </div>
            <button
              className={styles.tryAgainButton}
              onClick={() => {
                setVariations([]);
                setHeadline('');
              }}
            >
              Try Another Headline
            </button>
          </section>
        )}

        {batchResults.length > 0 && (
          <section className={styles.results}>
            <div className={styles.resultsHeader}>
              <h2 className={styles.resultsTitle}>
                <span className={styles.checkmark}>✓</span>
                Batch Results ({batchResults.filter(r => !r.error).length}/{batchResults.length} successful)
              </h2>
              <ExportButton results={batchResults} />
            </div>
            <div className={styles.batchResultsList}>
              {batchResults.map((result, i) => (
                <div key={i} className={styles.batchResultCard}>
                  <div className={styles.batchResultHeader}>
                    <h3 className={styles.batchResultOriginal}>{result.original}</h3>
                    {result.error && (
                      <span className={styles.batchResultError}>{result.error}</span>
                    )}
                  </div>
                  {!result.error && (
                    <div className={styles.variationsList}>
                      {result.variations.map((v, j) => (
                        <div key={j} className={styles.variationCard}>
                          <div className={styles.variationHeader}>
                            <ScoreBadge score={v.score} />
                            <CopyButton text={v.headline} />
                          </div>
                          <p className={styles.variationHeadline}>{v.headline}</p>
                          <p className={styles.variationReason}>{v.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <button
              className={styles.tryAgainButton}
              onClick={() => {
                setBatchResults([]);
                setBatchHeadlines('');
              }}
            >
              Process More Headlines
            </button>
          </section>
        )}

        <section className={styles.examples}>
          <h2 id="examples">Try It Now</h2>
          <p className={styles.examplesSubtitle}>Click an example to see HeadlineAI in action</p>
          <div className={styles.examplesGrid}>
            {[
              "10 Tips for Better Sleep",
              "How to Save Money Fast",
              "Why You Should Learn to Code",
              "The Best Places to Visit in 2026",
              "Why AI Will Change Everything",
              "Learn Guitar in 30 Days"
            ].map((example, i) => (
              <button
                key={i}
                className={styles.exampleButton}
                onClick={() => setHeadline(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </section>

        {hasSeenBanner && (
          <section className={styles.upgradeBanner}>
            <div className={styles.bannerContent}>
              <h3>You&apos;ve used {usageCount} free generations</h3>
              <p>Create unlimited headlines with Pro — $9/month</p>
              <button className={styles.bannerButton} onClick={handleGetPro} disabled={isLoadingCheckout}>
                {isLoadingCheckout ? 'Loading...' : 'Get Pro'}
              </button>
            </div>
          </section>
        )}

        <section className={styles.features}>
          <h2 id="examples">Why HeadlineAI?</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>⚡</div>
              <h3>Instant Results</h3>
              <p>Get 5 unique variations in under 3 seconds. No waiting, no queues.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>🎯</div>
              <h3>Quality Scored</h3>
              <p>Every headline is scored 1-100 so you know which one to pick.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>🧠</div>
              <h3>AI-Powered</h3>
              <p>Powered by advanced language models for genuinely creative variations.</p>
            </div>
          </div>
        </section>

        <section className={styles.pricing} id="pricing">
          <h2>Simple, Transparent Pricing</h2>
          <div className={styles.pricingGrid}>
            <div className={styles.pricingCard}>
              <h3>Free</h3>
              <div className={styles.price}>
                <span className={styles.currency}>$</span>
                <span className={styles.amount}>0</span>
                <span className={styles.period}>/month</span>
              </div>
              <ul className={styles.pricingFeatures}>
                <li>5 headline generations/day</li>
                <li>5 variations per headline</li>
                <li>Basic scoring</li>
              </ul>
              <button className={styles.pricingButton}>Current Plan</button>
            </div>
            <div className={`${styles.pricingCard} ${styles.pricingCardPro}`}>
              <div className={styles.popularBadge}>Most Popular</div>
              <h3>Pro</h3>
              <div className={styles.price}>
                <span className={styles.currency}>$</span>
                <span className={styles.amount}>9</span>
                <span className={styles.period}>/month</span>
              </div>
              <ul className={styles.pricingFeatures}>
                <li>Unlimited generations</li>
                <li>10 variations per headline</li>
                <li>Advanced scoring</li>
                <li>Priority processing</li>
                <li>Export to CSV</li>
              </ul>
              <button className={`${styles.pricingButton} ${styles.pricingButtonPro}`} onClick={handleGetPro} disabled={isLoadingCheckout}>
                {isLoadingCheckout ? 'Loading...' : 'Get Pro'}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 HeadlineAI. Built for content creators who mean business.</p>
      </footer>
    </div>
  );
}
