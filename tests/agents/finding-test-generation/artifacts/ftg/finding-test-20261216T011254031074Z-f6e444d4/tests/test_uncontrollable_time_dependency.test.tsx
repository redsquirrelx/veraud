import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_time_dependency
 * 
 * This test verifies that the 'AccountingPeriodsPage' component does not rely solely on 
 * an ambient system clock ('new Date()') for its internal state initialization, 
 * which makes the component impossible to test deterministically.
 * 
 * To pass this test, the component must be refactored to accept a clock/date provider 
 * or prop, rather than hardcoding 'new Date()' within the component body.
 */
it('test_uncontrollable_time_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // The violation is identified by the presence of hardcoded 'new Date()' 
  // used to initialize local state (month/year) without any injection mechanism 
  // (like a context provider or component props).
  //
  // A compliant component would either accept a 'date' prop or use a context 
  // provider for time, avoiding the direct 'new Date()' call in the main body.
  const hasUncontrolledDate = /const now = new Date\(\);/g.test(content);

  // The assertion succeeds if the component has been refactored (i.e., 'new Date()' 
  // is no longer used for local state initialization).
  expect(
    hasUncontrolledDate,
    'Component uses ambient system clock via "new Date()" for state initialization. Refactor to inject date via props or context to ensure testability.'
  ).toBe(false);
});
