import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_date_logic
 * 
 * Constraint: The component 'app/api/balance-sheet/route.ts' uses a hard-coded 'new Date()'
 * inside its 'todayIsoUtc' helper. This prevents testing the balance sheet for historical
 * or future periods when the 'hasta' parameter is omitted, as the default date is fixed
 * to the execution-time clock.
 * 
 * Oracle: This test parses the source file to verify that 'todayIsoUtc' is not a
 * flexible/injectable function, confirming the hard-coded dependency on 'new Date()'.
 * If the implementation is refactored to allow a parameter (e.g., 'todayIsoUtc(date?: Date)'),
 * this test will fail, indicating the property (controllability) has been achieved.
 */
it('test_uncontrollable_date_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set.');
  }

  const filePath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');

  // Verify file existence to ensure we are testing the right component
  expect(fs.existsSync(filePath), `Target file ${filePath} must exist`).toBe(true);

  const content = fs.readFileSync(filePath, 'utf-8');

  // Regex to match the function signature and its implementation
  // It specifically looks for the absence of parameters in the function definition
  // and the presence of the hard-coded instantiation.
  const functionMatch = content.match(/function todayIsoUtc\(\): string \{[\s\S]*?new Date\(\)/);

  // If the test finds the hard-coded implementation, it "fails" the control check,
  // meaning the finding (Uncontrollable Date Logic) is currently active.
  // A refactored implementation would change the signature or internal logic,
  // making this assertion pass (i.e., return false for the violation pattern).
  const isViolating = functionMatch !== null;

  expect(
    isViolating,
    "The function 'todayIsoUtc' is hard-coded to 'new Date()'. Refactor to accept an optional date parameter for testability."
  ).toBe(false);
});
