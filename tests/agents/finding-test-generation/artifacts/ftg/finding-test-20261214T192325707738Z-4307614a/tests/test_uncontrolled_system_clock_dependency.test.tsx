import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrolled_system_clock_dependency
 * 
 * Verifies that the component app/api/accounting-periods/route.ts adheres to the
 * testability requirement of avoiding direct ambient system clock dependencies.
 * 
 * The finding identifies usage of `new Date().getFullYear()` to determine the default year.
 * A compliant implementation must inject a clock provider or accept an optional parameter 
 * instead of accessing the global Date object directly in the route handler logic.
 * 
 * This test uses static analysis (string scanning) to ensure that the logic for 
 * "defaulting to the current system year" is not hardcoded via direct Date construction,
 * which enforces the architectural requirement for test-controllability.
 */
it('test_uncontrolled_system_clock_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = join(repoRoot, 'app/api/accounting-periods/route.ts');
  const fileContent = await readFile(filePath, 'utf8');

  // The violation is explicitly identified as: 
  // 'const year = yearParam ? Number(yearParam) : new Date().getFullYear();'
  // A compliant version should use a service (e.g. from 'lib/dates.ts') or dependency injection.
  const forbiddenPattern = /new\s+Date\(\)\.getFullYear\(\)/;

  const hasViolation = forbiddenPattern.test(fileContent);

  // If the violation is present, the test fails.
  // When the developer abstracts the clock access (e.g., calling a service that can be mocked),
  // this pattern will be removed, and the test will pass.
  expect(
    hasViolation, 
    'The file app/api/accounting-periods/route.ts directly accesses the system clock via new Date().getFullYear(). ' +
    'Please inject a clock service or pass the current year as a dependency to improve testability.'
  ).toBe(false);
});
