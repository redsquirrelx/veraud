import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrolled_system_clock_dependency
 * 
 * Verifies that the accounting periods API does not contain hardcoded direct access 
 * to the ambient system clock (new Date().getFullYear()), which prevents 
 * deterministic testing of period boundaries.
 * 
 * This test fails if the target source code contains 'new Date().getFullYear()',
 * indicating a lack of dependency injection for the current time.
 */
it('test_uncontrolled_system_clock_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`Could not read target file at ${targetPath}: ${e}`);
  }

  // The oracle: The code must not rely on the ambient system clock (new Date().getFullYear())
  // to determine the default year in the GET handler logic, as it prevents 
  // injection of time-based boundaries for testing.
  const hasUncontrolledClockAccess = /new\s+Date\(\)\.getFullYear\(\)/.test(content);

  expect(
    hasUncontrolledClockAccess,
    'Violation found: app/api/accounting-periods/route.ts reads the system clock directly (new Date().getFullYear()). ' +
    'Refactor to accept a clock service or current year as a dependency.'
  ).toBe(false);
});
