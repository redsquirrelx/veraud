import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Verification test for: Direct dependency on system clock via new Date()
 * 
 * The constraint requires that state initialization helpers (todayIso, startOfYearIso, startOfMonthIso)
 * should not hard-code 'new Date()' internally, as this forces dependency on the system clock
 * and prevents test isolation.
 * 
 * This test uses regex-based static analysis to verify that these functions in the target file
 * do not perform direct invocations of 'new Date()', which would signal a violation of the 
 * testability design principle.
 */
it('test_direct_dependency_on_system_clock_via_new_date', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const content = readFileSync(targetPath, 'utf-8');

  // Regex looking for the specific helper definitions to ensure we are targeting the right code block.
  // The violation is that these functions call 'new Date()' inside their body.
  const todayIsoMatch = content.match(/function todayIso\(\): string \{[\s\S]*?new Date\(\)/);
  const startOfYearIsoMatch = content.match(/function startOfYearIso\(\): string \{[\s\S]*?new Date\(\)/);
  const startOfMonthIsoMatch = content.match(/function startOfMonthIso\(\): string \{[\s\S]*?new Date\(\)/);

  // The assertion passes if NO direct 'new Date()' calls are found within the identified function bodies.
  // If a developer refactors to inject a date/clock provider, these functions will no longer
  // contain 'new Date()' or will accept arguments, making the regex fail to match the "bad" pattern.
  const hasViolations = todayIsoMatch || startOfYearIsoMatch || startOfMonthIsoMatch;

  expect(
    hasViolations,
    `Violation found: functions 'todayIso', 'startOfYearIso', or 'startOfMonthIso' 
     contain a direct 'new Date()' dependency, preventing test isolation.`
  ).toBeFalsy();
});
