'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (sessionId) {
      setStatus('success');
    } else {
      setStatus('error');
    }
  }, [sessionId]);

  if (status === 'loading') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.spinner} />
          <p>Processing your subscription...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.checkmark}>✓</div>
        <h1 className={styles.title}>Welcome to HeadlineAI Pro!</h1>
        <p>Your subscription has been activated. You now have unlimited access to all Pro features.</p>
        <div className={styles.features}>
          <h3 className={styles.featuresTitle}>Your Pro Benefits:</h3>
          <ul className={styles.featuresList}>
            <li className={styles.featureItem}>✓ Unlimited headline generations</li>
            <li className={styles.featureItem}>✓ 10 variations per headline (vs 5)</li>
            <li className={styles.featureItem}>✓ Advanced scoring algorithm</li>
            <li className={styles.featureItem}>✓ Priority processing</li>
            <li className={styles.featureItem}>✓ Export to CSV</li>
          </ul>
        </div>
        <a href="/" className={styles.button}>
          Start Creating Headlines
        </a>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.spinner} />
        <p>Loading...</p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SuccessContent />
    </Suspense>
  );
}
