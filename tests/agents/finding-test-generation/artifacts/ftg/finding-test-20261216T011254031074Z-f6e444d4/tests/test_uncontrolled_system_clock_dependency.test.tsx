import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrolled_system_clock_dependency
 * 
 * Verifies that the component app/api/accounting-periods/route.ts avoids 
 * hardcoded dependencies on the ambient system clock (new Date().getFullYear()), 
 * which impairs test controllability.
 * 
 * A compliant implementation should allow the year to be provided via injection 
 * or parameters, and not rely on global state that cannot be mocked without 
 * monkeypatching. This check uses static analysis of the source code to 
 * detect the specific usage of 'new Date().getFullYear()' which is the 
 * documented source of the uncontrolled system clock dependency.
 */
it('test_uncontrolled_system_clock_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not defined');
  }

  const filePath = join(repoRoot, 'app/api/accounting-periods/route.ts');
  
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (e) {
    throw new Error(`Could not read target file: ${filePath}`);
  }

  // The violation is explicitly identified as: 
  // "const year = yearParam ? Number(yearParam) : new Date().getFullYear();"
  // This direct call prevents test isolation.
  const violationPattern = /new\s+Date\(\)\.getFullYear\(\)/;

  const hasViolation = violationPattern.test(content);

  // The oracle asserts that this pattern should NOT exist in a refactored, 
  // testable version. If it exists, the component is non-deterministic 
  // relative to the test environment.
  expect(
    hasViolation, 
    'The component directly reads the system clock via new Date().getFullYear(). ' +
    'Please refactor to inject the date or accept a provider function to allow ' +
    'deterministic testing.'
  ).toBe(false);
});
