import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_and_timer
 * 
 * Verifies that 'app/accounting/reports/cash-flow/page.tsx' does not rely on ambient 
 * execution environments (global Date or direct setTimeout) for its core state/logic 
 * initialization, which prevents deterministic testing.
 * 
 * The constraint: Components should be testable by injecting time-based dependencies.
 * Violation: Hardcoded 'new Date()' usage in top-level or state-initializer functions 
 * and hidden 'setTimeout' timers that trigger side effects without injection seams.
 */
it('test_uncontrollable_ambient_clock_and_timer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  // Verify file existence
  expect(fs.existsSync(filePath), `Target file ${filePath} must exist`).toBe(true);

  const content = fs.readFileSync(filePath, 'utf-8');

  // Logic: The component defines functions like `todayIso`, `startOfYearIso`, etc.
  // inside the module scope that perform `new Date()`. These are implicitly
  // used in `useState` initializers.
  // The 'fixed' state would involve removing these side-effect-heavy initializers
  // in favor of props or a context-based clock provider.
  
  // Detection Strategy:
  // 1. Detect if 'new Date()' is called in scope-level helper functions (e.g., todayIso, etc.)
  // 2. Detect if 'setTimeout' is present in a 'useEffect' block (hardcoded scheduler)
  
  const hasAmbientDate = /function\s+\w+Iso\(\):\s+string\s*\{\s*const\s+now\s*=\s*new\s+Date\(\);/g.test(content);
  const hasAmbientTimer = /useEffect\(\(\)\s*=>\s*\{\s*const\s+timer\s*=\s*setTimeout\(\(\)\s*=>\s*\{/g.test(content);

  // Assertion: The violation is present if these hard-coded patterns are detected.
  // A clean, testable implementation must refactor these away.
  const isViolating = hasAmbientDate || hasAmbientTimer;

  expect(
    isViolating, 
    'Component contains uncontrollable ambient new Date() or setTimeout. Refactor to use prop-based clock/scheduler injection.'
  ).toBe(false);
});
