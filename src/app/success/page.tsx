'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';

export default function SuccessPage() {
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
        <h1>Welcome to HeadlineAI Pro!</h1>
        <p>Your subscription has been activated. You now have unlimited access to all Pro features.</p>
        <div className={styles.features}>
          <h3>Your Pro Benefits:</h3>
          <ul>
            <li>✓ Unlimited headline generations</li>
            <li>✓ 10 variations per headline (vs 5)</li>
            <li>✓ Advanced scoring algorithm</li>
            <li>✓ Priority processing</li>
            <li>✓ Export to CSV</li>
          </ul>
        </div>
        <a href="/" className={styles.button}>
          Start Creating Headlines
        </a>
      </div>
    </div>
  );
}