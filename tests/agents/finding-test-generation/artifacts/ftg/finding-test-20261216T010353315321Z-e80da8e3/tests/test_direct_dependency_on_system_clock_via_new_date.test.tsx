import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification test for: Direct dependency on system clock via new Date().
 * 
 * The constraint requires that functions like 'todayIso', 'startOfYearIso', and 'startOfMonthIso' 
 * should not rely on 'new Date()' to enable proper testing/mocking.
 * 
 * This test uses static analysis to ensure that these functions are not 
 * using 'new Date()' internally. A compliant implementation should accept a date 
 * or a clock provider as an argument, or be refactored to remove the hard-coded dependency.
 */
it('test_direct_dependency_on_system_clock_via_new_date', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');

  // Ensure file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  // Oracle: Check if these functions contain "new Date()"
  // We identify the functions by checking for the function declaration + "new Date()" string inside them.
  const functionsToCheck = [
    { name: 'todayIso', pattern: /function todayIso\(\): string \{[^}]*new Date\(\)[^}]*\}/ },
    { name: 'startOfYearIso', pattern: /function startOfYearIso\(\): string \{[^}]*new Date\(\)[^}]*\}/ },
    { name: 'startOfMonthIso', pattern: /function startOfMonthIso\(\): string \{[^}]*new Date\(\)[^}]*\}/ }
  ];

  for (const fn of functionsToCheck) {
    const isViolating = fn.pattern.test(content);
    
    // The test FAILS if the pattern is found (violation), PASSES if it is removed (fixed).
    expect(
      isViolating,
      `Violation found: The function '${fn.name}' depends directly on the system clock via 'new Date()'.`
    ).toBe(false);
  }
});
