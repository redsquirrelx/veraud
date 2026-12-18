import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_and_timer
 * 
 * Verifies that 'app/accounting/reports/cash-flow/page.tsx' does not rely on ambient 'new Date()' 
 * calls and hard-coded 'setTimeout' timers, which prevent deterministic testing.
 * 
 * The violation: The file uses 'new Date()' inside functions like 'todayIso'/'startOfYearIso' 
 * and a direct 'setTimeout' inside 'useEffect', preventing injection of controlled time/schedulers.
 * 
 * A compliant implementation would move time/timer logic to an injectable service, 
 * helper with default parameters, or a prop, allowing tests to mock the clock and tick.
 */
it('test_uncontrollable_ambient_clock_and_timer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set.');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // We check for direct usage of 'new Date()' inside component-scoped functions 
  // and the usage of 'setTimeout' in a way that suggests uncontrolled execution.
  // The oracle: If the code contains direct instantiation for state initialization, 
  // it violates the controllability requirement.
  
  const hasUncontrolledDate = /function (todayIso|startOfYearIso|startOfMonthIso)\(\) \{[\s\S]*?new Date\(\)/.test(content);
  const hasUncontrolledTimer = /useEffect\(\(\) => \{\n\s*const timer = setTimeout\(/g.test(content);

  const isViolating = hasUncontrolledDate || hasUncontrolledTimer;

  // The assertion passes if the implementation has been refactored to remove 
  // direct ambient dependencies.
  expect(
    isViolating,
    'Component contains uncontrollable ambient new Date() or setTimeout. Please refactor to inject a clock/scheduler.'
  ).toBe(false);
});
