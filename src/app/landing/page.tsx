'use client';

import { useState, useEffect } from 'react';
import styles from './page.module.css';

export default function LandingPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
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

        <section className={`${styles.social} ${mounted ? styles.visible : ''}`}>
          <h2 className={styles.sectionTitle}>Trusted by 10,000+ Creators</h2>
          <div className={styles.testimonials}>
            <div className={styles.testimonial}>
              <p className={styles.quote}>
                &quot;I doubled my YouTube click-through rate in two weeks. This tool is incredible.&quot;
              </p>
              <div className={styles.author}>
                <span className={styles.authorName}>Sarah K.</span>
                <span className={styles.authorRole}>YouTuber, 200K subscribers</span>
              </div>
            </div>
            <div className={styles.testimonial}>
              <p className={styles.quote}>
                &quot;My email open rates went from 20% to 35%+. HeadlineAI pays for itself.&quot;
              </p>
              <div className={styles.author}>
                <span className={styles.authorName}>Mike R.</span>
                <span className={styles.authorRole}>Newsletter writer, 50K readers</span>
              </div>
            </div>
            <div className={styles.testimonial}>
              <p className={styles.quote}>
                &quot;Finally, a tool that actually understands what makes people click.&quot;
              </p>
              <div className={styles.author}>
                <span className={styles.authorName}>Lisa T.</span>
                <span className={styles.authorRole}>Content marketer</span>
              </div>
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
          <p>Join thousands of content creators already using HeadlineAI.</p>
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