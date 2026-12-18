import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_time_dependency_via_hardcoded_new
 * 
 * Verifies that the `executeTransformation` function in `lib/services/purchases/transformation.ts`
 * suffers from an uncontrollable time dependency by using `new Date()` directly.
 * 
 * Compliant implementations should accept an optional `date` parameter or use a clock provider 
 * to allow test-time manipulation of the transaction date.
 * 
 * Violation oracle: The test FAILS if it finds `new Date()` used directly inside the 
 * `executeTransformation` or `registerTransformation` functions, as they are hardcoded
 * to the system clock.
 */
it('test_uncontrollable_time_dependency_via_hardcoded_new', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT env var not set');
  }

  const targetPath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');

  // Verify file existence
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // Regex to detect usage of 'new Date()' inside the specific functions.
  // The vulnerability is that the function performs 'date: new Date()' 
  // without any parameter or provider override.
  const functionBlocks = [
    /export async function executeTransformation\(([^)]*)\)\s*\{[\s\S]*?date:\s*new Date\(\)/,
    /export async function registerTransformation\(([^)]*)\)\s*\{[\s\S]*?date:\s*new Date\(\)/
  ];

  const hasViolation = functionBlocks.some((pattern) => pattern.test(content));

  // The assertion: if it still contains hardcoded 'new Date()' in these transaction contexts, 
  // it violates the controllability test principle.
  // A fix would involve changing signature to (..., date: Date = new Date()) or similar.
  expect(hasViolation, 
    'The function executeTransformation or registerTransformation uses hardcoded "new Date()". ' +
    'Refactor to allow an optional date parameter or a clock provider to ensure test controllability.'
  ).toBe(false);
});
