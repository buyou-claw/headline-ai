'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { createTest, getAllTests, recordClick, deleteTest, getStats, ABTest } from '@/lib/ab-testing';

// Initialize from localStorage synchronously (no effect needed)
const initialTests = getAllTests();
const initialStats = getStats();

export default function ABTestPage() {
  const [view, setView] = useState<'create' | 'results'>('create');
  const [headlineA, setHeadlineA] = useState('');
  const [headlineB, setHeadlineB] = useState('');
  const [activeTest, setActiveTest] = useState<ABTest | null>(null);
  const [tests, setTests] = useState<ABTest[]>(initialTests);
  const [stats, setStats] = useState(initialStats);
  const [clickedVariant, setClickedVariant] = useState<'A' | 'B' | null>(null);

  // Reload data from localStorage
  const loadData = useCallback(() => {
    setTests(getAllTests());
    setStats(getStats());
  }, []);

  // 创建测试
  const handleCreateTest = () => {
    if (!headlineA.trim() || !headlineB.trim()) return;
    const test = createTest(headlineA.trim(), headlineB.trim());
    setActiveTest(test);
    setHeadlineA('');
    setHeadlineB('');
    loadData();
  };

  // 点击选择
  const handleVote = (variant: 'A' | 'B') => {
    if (!activeTest) return;
    const updated = recordClick(activeTest.id, variant);
    if (updated) {
      setActiveTest(updated);
      setClickedVariant(variant);
      loadData();
      setTimeout(() => setClickedVariant(null), 1500);
    }
  };

  // 删除测试
  const handleDelete = (id: string) => {
    deleteTest(id);
    if (activeTest?.id === id) setActiveTest(null);
    loadData();
  };

  // 加载历史测试到预览
  const loadTestToPreview = (test: ABTest) => {
    setActiveTest(test);
    setView('create');
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>H</span>
          <span>HeadlineAI</span>
        </div>
        <nav className={styles.nav}>
          <Link href="/">Home</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.title}>
            A/B Test Your <span className={styles.highlight}>Headlines</span>
          </h1>
          <p className={styles.subtitle}>
            Compare two headlines and track which one gets more clicks.
            Make data-driven decisions backed by real engagement.
          </p>
        </section>

        {/* 标签切换 */}
        <div className={styles.tabToggle}>
          <button
            className={`${styles.tabButton} ${view === 'create' ? styles.tabButtonActive : ''}`}
            onClick={() => setView('create')}
          >
            Test Headlines
          </button>
          <button
            className={`${styles.tabButton} ${view === 'results' ? styles.tabButtonActive : ''}`}
            onClick={() => setView('results')}
          >
            Results ({tests.length})
          </button>
        </div>

        {view === 'create' ? (
          <>
            {/* 创建新测试 */}
            {!activeTest ? (
              <section className={styles.createSection}>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Headline A</label>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Enter first headline..."
                    value={headlineA}
                    onChange={(e) => setHeadlineA(e.target.value)}
                    maxLength={150}
                  />
                </div>

                <div className={styles.vsBadge}>VS</div>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Headline B</label>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Enter second headline..."
                    value={headlineB}
                    onChange={(e) => setHeadlineB(e.target.value)}
                    maxLength={150}
                  />
                </div>

                <button
                  className={styles.startButton}
                  onClick={handleCreateTest}
                  disabled={!headlineA.trim() || !headlineB.trim()}
                >
                  Start A/B Test
                </button>
              </section>
            ) : (
              /* 预览测试 */
              <section className={styles.previewSection}>
                <div className={styles.previewHeader}>
                  <h2 className={styles.previewTitle}>Your A/B Test</h2>
                  <button
                    className={styles.newTestButton}
                    onClick={() => setActiveTest(null)}
                  >
                    New Test
                  </button>
                </div>

                <div className={styles.previewCard}>
                  <div className={styles.previewLabel}>TEST ID</div>
                  <div className={styles.testId}>{activeTest.id}</div>
                </div>

                <div className={styles.variantsGrid}>
                  <div
                    className={`${styles.variantCard} ${styles.variantA} ${clickedVariant === 'A' ? styles.variantClicked : ''}`}
                    onClick={() => handleVote('A')}
                  >
                    <div className={styles.variantLabel}>A</div>
                    <p className={styles.variantHeadline}>{activeTest.headlineA}</p>
                    <div className={styles.variantClicks}>
                      {activeTest.clicksA} clicks
                    </div>
                    {clickedVariant === 'A' && (
                      <div className={styles.clickedOverlay}>Clicked!</div>
                    )}
                  </div>

                  <div className={styles.variantDivider}>VS</div>

                  <div
                    className={`${styles.variantCard} ${styles.variantB} ${clickedVariant === 'B' ? styles.variantClicked : ''}`}
                    onClick={() => handleVote('B')}
                  >
                    <div className={styles.variantLabel}>B</div>
                    <p className={styles.variantHeadline}>{activeTest.headlineB}</p>
                    <div className={styles.variantClicks}>
                      {activeTest.clicksB} clicks
                    </div>
                    {clickedVariant === 'B' && (
                      <div className={styles.clickedOverlay}>Clicked!</div>
                    )}
                  </div>
                </div>

                <div className={styles.totalClicks}>
                  Total clicks: {activeTest.clicksA + activeTest.clicksB}
                  {activeTest.clicksA + activeTest.clicksB >= 10 && (
                    <span className={styles.minVotesHint}>
                      (Minimum votes reached for winner determination)
                    </span>
                  )}
                </div>

                {/* 统计卡片 */}
                <div className={styles.statsCards}>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.totalTests}</div>
                    <div className={styles.statLabel}>Total Tests</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.totalClicks}</div>
                    <div className={styles.statLabel}>Total Clicks</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.avgClicksPerTest}</div>
                    <div className={styles.statLabel}>Avg Clicks/Test</div>
                  </div>
                </div>

                <p className={styles.shareHint}>
                  Share this page with users to collect votes. Each click is tracked locally.
                </p>
              </section>
            )}
          </>
        ) : (
          /* 历史结果 */
          <section className={styles.resultsSection}>
            {tests.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No A/B tests yet.</p>
                <button
                  className={styles.startButton}
                  onClick={() => setView('create')}
                >
                  Create Your First Test
                </button>
              </div>
            ) : (
              <>
                <div className={styles.statsCards}>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.totalTests}</div>
                    <div className={styles.statLabel}>Total Tests</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.totalClicks}</div>
                    <div className={styles.statLabel}>Total Clicks</div>
                  </div>
                  <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.avgClicksPerTest}</div>
                    <div className={styles.statLabel}>Avg Clicks/Test</div>
                  </div>
                </div>

                <div className={styles.testsList}>
                  {tests.map((test) => {
                    const total = test.clicksA + test.clicksB;
                    const percentA = total > 0 ? Math.round((test.clicksA / total) * 100) : 50;
                    const percentB = total > 0 ? Math.round((test.clicksB / total) * 100) : 50;

                    return (
                      <div key={test.id} className={styles.testCard}>
                        <div className={styles.testCardHeader}>
                          <span className={styles.testIdSmall}>{test.id}</span>
                          <button
                            className={styles.deleteButton}
                            onClick={() => handleDelete(test.id)}
                          >
                            Delete
                          </button>
                        </div>

                        <div className={styles.testHeadlines}>
                          <div className={`${styles.testHeadline} ${test.winner === 'A' ? styles.winner : ''}`}>
                            <span className={styles.winnerBadge}>
                              {test.winner === 'A' ? 'WINNER' : 'A'}
                            </span>
                            <p>{test.headlineA}</p>
                            <span className={styles.clickCount}>{test.clicksA} clicks ({percentA}%)</span>
                            <div className={styles.progressBar}>
                              <div
                                className={styles.progressFillA}
                                style={{ width: `${percentA}%` }}
                              />
                            </div>
                          </div>

                          <div className={`${styles.testHeadline} ${test.winner === 'B' ? styles.winner : ''}`}>
                            <span className={styles.winnerBadge}>
                              {test.winner === 'B' ? 'WINNER' : 'B'}
                            </span>
                            <p>{test.headlineB}</p>
                            <span className={styles.clickCount}>{test.clicksB} clicks ({percentB}%)</span>
                            <div className={styles.progressBar}>
                              <div
                                className={styles.progressFillB}
                                style={{ width: `${percentB}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className={styles.testFooter}>
                          <span className={styles.testDate}>
                            {new Date(test.createdAt).toLocaleDateString()}
                          </span>
                          <button
                            className={styles.previewButton}
                            onClick={() => loadTestToPreview(test)}
                          >
                            Open Test
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {/* 功能说明 */}
        <section className={styles.infoSection}>
          <h2 className={styles.infoTitle}>How A/B Testing Works</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoCard}>
              <div className={styles.infoNumber}>1</div>
              <h3>Create Test</h3>
              <p>Enter two headline variations you want to compare.</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoNumber}>2</div>
              <h3>Share & Collect</h3>
              <p>Open the test and share with your audience. Each click is tracked.</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoNumber}>3</div>
              <h3>Analyze Results</h3>
              <p>View click data and winner determination after 10+ votes.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>HeadlineAI A/B Testing - Data-driven headline optimization</p>
      </footer>
    </div>
  );
}
