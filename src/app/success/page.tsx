'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  // Show error state if no session_id
  if (!sessionId) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.errorIcon}>✗</div>
          <h1 className={styles.title}>Something went wrong</h1>
          <p>We could not verify your subscription. Please contact support if this persists.</p>
          <Link href="/" className={styles.button}>
            Go Home
          </Link>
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
        <Link href="/" className={styles.button}>
          Start Creating Headlines
        </Link>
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
