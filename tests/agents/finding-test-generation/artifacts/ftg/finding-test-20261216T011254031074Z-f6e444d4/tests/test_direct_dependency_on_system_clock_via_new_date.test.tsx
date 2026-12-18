import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for: Direct dependency on system clock via new Date()
 * 
 * The constraint requires that components should allow their hard-to-substitute 
 * dependencies to be substituted for testing. The functions 'todayIso', 
 * 'startOfYearIso', and 'startOfMonthIso' inside 'app/accounting/reports/cash-flow/page.tsx'
 * are hard-coded to call 'new Date()', preventing dependency injection or 
 * time-mocking without global monkeypatching.
 * 
 * This test verifies the presence of these hard-coded calls to ensure they are 
 * caught as a violation of the test-isolation principle. A fixed implementation 
 * would typically move these dependencies to a clock-provider or pass date 
 * parameters from props, removing the global 'new Date()' constructor usage 
 * inside these specific initializers.
 */
it('test_direct_dependency_on_system_clock_via_new_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const content = await readFile(targetPath, 'utf-8');

  // We look for the patterns defined in the finding justification.
  // The violation is the existence of 'new Date()' inside the specific functions
  // used for state initialization.
  const functionsToCheck = [
    { name: 'todayIso', regex: /function todayIso\(\): string \{[\s\S]*?new Date\(\)/ },
    { name: 'startOfYearIso', regex: /function startOfYearIso\(\): string \{[\s\S]*?new Date\(\)/ },
    { name: 'startOfMonthIso', regex: /function startOfMonthIso\(\): string \{[\s\S]*?new Date\(\)/ }
  ];

  const violations = functionsToCheck.filter((fn) => fn.regex.test(content));

  // The assertion: The test fails if any of these functions still use 'new Date()'.
  // Once the user refactors them to accept an injected clock or props, these 
  // patterns will no longer match, making the test PASS.
  expect(
    violations,
    `Violation found: The following state initializer functions still directly instantiate 'new Date()': ${violations.map(v => v.name).join(', ')}`
  ).toHaveLength(0);
});
