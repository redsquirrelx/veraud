import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_uncontrollable_time_dependency_via_hardcoded_new
 * 
 * Constraint: Components should allow the entries, states, and conditions needed 
 * for their execution to be controlled by the test (testability/controllability).
 * 
 * The `executeTransformation` function in `lib/services/purchases/transformation.ts` 
 * directly invokes `new Date()` within its logic. This prevents deterministic 
 * testing of transactions, as the date cannot be injected or mocked.
 * 
 * A compliant implementation should accept an optional `date` parameter (e.g., 
 * `date: Date = new Date()`) to support time-controlled testing.
 */
it('test_uncontrollable_time_dependency_via_hardcoded_new', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found: ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  /**
   * The oracle checks if `new Date()` is used within the `executeTransformation` function.
   * If the function is compliant, it should accept an optional parameter or 
   * use a clock provider, and the literal `new Date()` should NOT be used 
   * inside the transaction block for the `date` property.
   * 
   * To pass, the code must be refactored to allow an injected date.
   * We detect the violation if `new Date()` is still present within the 
   * implementation of `executeTransformation`.
   */
  const executeTransformationRegex = /export async function executeTransformation\(([^)]*)\)[\s\S]*?async \(tx\) => \{[\s\S]*?date: new Date\(\)/;
  
  const hasViolation = executeTransformationRegex.test(content);

  // If hasViolation is true, the test fails (correct behavior for finding).
  // If false, the test passes (code is refactored).
  expect(
    hasViolation, 
    'Found hardcoded new Date() in executeTransformation. Refactor to accept an optional date parameter to allow testability.'
  ).toBe(false);
});
