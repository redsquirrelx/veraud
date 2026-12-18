import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for: Uncontrolled system clock dependency.
 * 
 * The component `app/api/accounting-periods/route.ts` must not directly invoke 
 * `new Date().getFullYear()` to determine the default year for query parameters.
 * This pattern creates a hard dependency on the system clock that prevents 
 * deterministic testing of period boundary logic.
 * 
 * Compliant implementations should use a clock provider or dependency injection 
 * to allow tests to specify the "current" year.
 */
it('test_uncontrolled_system_clock_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const targetPath = join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  // Ensure the file exists and is readable
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (err) {
    throw new Error(`Could not read target file at ${targetPath}: ${err}`);
  }

  // The assertion: The code should NOT contain a direct instantiation of Date 
  // used to calculate a year within the logic flow, as identified in the 
  // "Uncontrolled system clock dependency" finding.
  // We check for the specific pattern identified in the finding: 
  // "const year = yearParam ? Number(yearParam) : new Date().getFullYear();"
  
  const matches = content.match(/new Date\(\)\.getFullYear\(\)/g);
  
  // The test fails if the violating pattern is found.
  // If the developer refactors this to use an injected service or optional parameter
  // as per the recommendation, this count will be 0.
  expect(
    matches, 
    'Found direct use of "new Date().getFullYear()" in app/api/accounting-periods/route.ts. ' +
    'Please inject a clock provider or provide an explicit default year in the test parameters.'
  ).toBeNull();
});
