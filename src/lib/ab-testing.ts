// A/B Testing Utility - 本地存储追踪
// 使用 localStorage 追踪 A/B 测试结果，无需后端

export interface ABTest {
  id: string;
  headlineA: string;
  headlineB: string;
  clicksA: number;
  clicksB: number;
  createdAt: number;
  winner?: 'A' | 'B' | null;
}

const STORAGE_KEY = 'headline_ab_tests';

// 获取所有测试
export function getAllTests(): ABTest[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// 获取单个测试
export function getTest(id: string): ABTest | null {
  const tests = getAllTests();
  return tests.find(t => t.id === id) || null;
}

// 创建新测试
export function createTest(headlineA: string, headlineB: string): ABTest {
  const test: ABTest = {
    id: generateId(),
    headlineA,
    headlineB,
    clicksA: 0,
    clicksB: 0,
    createdAt: Date.now(),
    winner: null,
  };
  const tests = getAllTests();
  tests.unshift(test); // 新测试在前
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
  return test;
}

// 记录点击
export function recordClick(testId: string, variant: 'A' | 'B'): ABTest | null {
  const tests = getAllTests();
  const index = tests.findIndex(t => t.id === testId);
  if (index === -1) return null;

  if (variant === 'A') {
    tests[index].clicksA += 1;
  } else {
    tests[index].clicksB += 1;
  }

  // 自动判断赢家（当有足够数据时）
  const total = tests[index].clicksA + tests[index].clicksB;
  if (total >= 10) {
    if (tests[index].clicksA > tests[index].clicksB) {
      tests[index].winner = 'A';
    } else if (tests[index].clicksB > tests[index].clicksA) {
      tests[index].winner = 'B';
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
  return tests[index];
}

// 删除测试
export function deleteTest(id: string): boolean {
  const tests = getAllTests();
  const filtered = tests.filter(t => t.id !== id);
  if (filtered.length === tests.length) return false;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// 清除所有测试
export function clearAllTests(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// 生成唯一ID
function generateId(): string {
  return `ab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 获取统计信息
export function getStats(): { totalTests: number; totalClicks: number; avgClicksPerTest: number } {
  const tests = getAllTests();
  const totalClicks = tests.reduce((sum, t) => sum + t.clicksA + t.clicksB, 0);
  return {
    totalTests: tests.length,
    totalClicks,
    avgClicksPerTest: tests.length > 0 ? Math.round(totalClicks / tests.length) : 0,
  };
}
