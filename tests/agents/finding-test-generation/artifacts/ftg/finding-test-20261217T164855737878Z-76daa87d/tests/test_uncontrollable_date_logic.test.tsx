import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_date_logic
 * 
 * Constraint: Components should allow the entries, states, dependencies and conditions 
 * needed to execute their documented behaviors to be established and varied by the test.
 * 
 * The function `todayIsoUtc` in `app/api/balance-sheet/route.ts` is hard-coded to 
 * `new Date()`. This test verifies that the implementation of `todayIsoUtc` is 
 * NOT parameterized (which makes it hard to test). 
 * 
 * Note: A compliant implementation would accept an optional `date` parameter 
 * (e.g., `todayIsoUtc(now: Date = new Date())`), allowing tests to inject 
 * arbitrary dates. The current implementation uses a fixed local `new Date()` 
 * inside the scope of the function, which is the pattern identified as violating 
 * the test-controllability criterion.
 */
it('test_uncontrollable_date_logic', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  
  // 1. Verify file exists
  expect(fs.existsSync(targetPath), 'Target file must exist').toBe(true);

  const content = fs.readFileSync(targetPath, 'utf-8');

  // 2. Oracle: The function should NOT be parameterized if it remains uncontrollable.
  // We detect the specific hard-coded signature described in the finding.
  // A refactored (fixed) version would look like `todayIsoUtc(now: Date = new Date())`
  // or similar dependency injection.
  const hasParameter = /function\s+todayIsoUtc\s*\(\s*[^)]+\s*\)/.test(content);
  
  // If the function has parameters, the logic is controllable (PASS).
  // If the function takes no parameters (e.g., `function todayIsoUtc(): string`),
  // it is currently uncontrollable (FAIL).
  expect(hasParameter, 'todayIsoUtc should accept a date parameter to allow dependency injection for testing').toBe(true);
});
