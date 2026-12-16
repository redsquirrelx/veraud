import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { process } from 'node:process';

/**
 * Verification Test: test_uncontrollable_ambient_clock_and_timer
 * 
 * Criterion: Components must allow dependencies (clock, scheduler) to be injected
 * to enable deterministic testing. The target component app/accounting/reports/cash-flow/page.tsx
 * uses 'new Date()' and 'setTimeout' directly, preventing time-travel testing.
 * 
 * This test uses AST-like source code analysis to verify the presence of these
 * hard-coded ambient dependencies. A compliant implementation should not directly
 * instantiate 'new Date()' or call 'setTimeout' within the component body or effects.
 */
it('test_uncontrollable_ambient_clock_and_timer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not defined');
  }

  const targetPath = join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const source = await readFile(targetPath, 'utf-8');

  // Verify the component directly references the forbidden ambient dependencies.
  // We look for patterns: 
  // 1. 'new Date()' used inside functions (todayIso, startOfYearIso, startOfMonthIso)
  // 2. 'setTimeout' used inside 'useEffect'
  
  const hasAmbientDate = /new\s+Date\(\)/.test(source);
  const hasAmbientTimer = /setTimeout\s*\(/ .test(source);

  // Assertion: If the component has these, the property is violated.
  // The test PASSES if the implementation is refactored to remove these direct calls.
  // If they are still present, the test fails, indicating lack of controllability.
  const isViolating = hasAmbientDate || hasAmbientTimer;

  expect(
    isViolating,
    'Component still uses hard-coded "new Date()" or "setTimeout". ' +
    'Refactor to inject a clock/scheduler to ensure test controllability.'
  ).toBe(false);
});
