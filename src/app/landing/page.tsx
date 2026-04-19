'use client';

import { useState, useEffect } from 'react';
import styles from './page.module.css';

export default function LandingPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Intentionally setting state once on mount for CSS transition visibility
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        alert('Something went wrong. Please try again.');
      }
    } catch {
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>H</span>
          <span>HeadlineAI</span>
        </div>
        <nav className={styles.nav}>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={`${styles.hero} ${mounted ? styles.visible : ''}`}>
          <h1 className={styles.title}>
            Write Headlines That{' '}
            <span className={styles.highlight}>Get Clicked</span>
          </h1>
          <p className={styles.subtitle}>
            AI-powered headline optimization for content creators, marketers, and bloggers.
            Transform ordinary titles into viral-worthy hooks in seconds.
          </p>

          {!submitted ? (
            <form className={styles.form} onSubmit={handleSubmit}>
              <input
                type="email"
                className={styles.input}
                placeholder="Enter your email for early access"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button
                type="submit"
                className={styles.button}
                disabled={loading}
              >
                {loading ? 'Joining...' : 'Join Waitlist'}
              </button>
            </form>
          ) : (
            <div className={styles.success}>
              <span className={styles.checkmark}>✓</span>
              <p>You&apos;re on the list! We&apos;ll notify you when we launch.</p>
            </div>
          )}

          <p className={styles.hint}>Free 5 headlines per day. No credit card required.</p>
        </section>

        <section className={`${styles.features} ${mounted ? styles.visible : ''}`} id="features">
          <h2 className={styles.sectionTitle}>Why Content Creators Love HeadlineAI</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
              </div>
              <h3>10x Your Headlines</h3>
              <p>Enter one headline, get 10 viral-worthy variations. Pick the best performer.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <h3>Quality Scored</h3>
              <p>Every headline is AI-scored 1-100. Know exactly which one will perform.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <h3>Instant Results</h3>
              <p>Get your variations in under 3 seconds. No queues, no waiting.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h3>Platform Optimized</h3>
              <p>Headlines tuned for YouTube, Twitter, blogs, and newsletters.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.features} ${mounted ? styles.visible : ''}`} id="howitworks">
          <h2 className={styles.sectionTitle}>How It Works</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="9" x2="20" y2="9"/>
                  <line x1="4" y1="15" x2="20" y2="15"/>
                  <line x1="10" y1="3" x2="8" y2="21"/>
                  <line x1="16" y1="3" x2="14" y2="21"/>
                </svg>
              </div>
              <h3>1. Enter Your Headline</h3>
              <p>Type in your current headline or one you&apos;re considering.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a10 10 0 1 0 10 10H12V2z"/>
                  <path d="M12 2a10 10 0 0 1 10 10"/>
                </svg>
              </div>
              <h3>2. Get 10 Variations</h3>
              <p>Our AI generates 10 different versions optimized for your platform.</p>
            </div>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <h3>3. Pick the Best</h3>
              <p>Compare scores and choose the headline most likely to succeed.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.pricing} ${mounted ? styles.visible : ''}`} id="pricing">
          <h2 className={styles.sectionTitle}>Simple, Transparent Pricing</h2>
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
                <li>Basic quality scoring</li>
              </ul>
              <span className={styles.pricingButton}>Current Plan</span>
            </div>
            <div className={`${styles.pricingCard} ${styles.pricingCardPro}`}>
              <div className={styles.popularBadge}>Best Value</div>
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
                <li>Platform optimization</li>
                <li>Export to CSV</li>
              </ul>
              <span className={`${styles.pricingButton} ${styles.pricingButtonPro}`}>Coming Soon</span>
            </div>
          </div>
        </section>

        <section className={`${styles.cta} ${mounted ? styles.visible : ''}`}>
          <h2>Ready to Go Viral?</h2>
          <p>Be the first to transform your headlines with AI.</p>
          {!submitted ? (
            <form className={styles.form} onSubmit={handleSubmit}>
              <input
                type="email"
                className={styles.input}
                placeholder="Enter your email for early access"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button
                type="submit"
                className={styles.button}
                disabled={loading}
              >
                {loading ? 'Joining...' : 'Join Waitlist'}
              </button>
            </form>
          ) : (
            <div className={styles.success}>
              <span className={styles.checkmark}>✓</span>
              <p>You&apos;re on the list!</p>
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 HeadlineAI. Built for content creators who mean business.</p>
      </footer>
    </div>
  );
}