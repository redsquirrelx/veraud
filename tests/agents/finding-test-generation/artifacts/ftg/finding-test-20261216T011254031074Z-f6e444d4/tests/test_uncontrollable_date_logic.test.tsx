import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_date_logic
 * 
 * Verifies that the 'todayIsoUtc' logic inside app/api/balance-sheet/route.ts
 * is not encapsulated behind a hard-coded 'new Date()' that prevents test 
 * controllability.
 * 
 * The constraint requires that logic for determining the default date (when 
 * 'hasta' is missing) must be testable (i.e., injectible or configurable). 
 * This test uses AST-like inspection of the file to verify if 'todayIsoUtc' 
 * remains a self-contained, hard-coded implementation. 
 * 
 * A compliant implementation should either:
 * 1. Accept a 'date' parameter to the function.
 * 2. Use a clock provider injected into the context.
 * 
 * Failing condition: The function is defined without parameters and instantiates 
 * 'new Date()' internally.
 */
it('test_uncontrollable_date_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/balance-sheet/route.ts');
  
  // Verify existence
  expect(fs.existsSync(targetPath), 'Target file must exist').toBe(true);

  const content = fs.readFileSync(targetPath, 'utf-8');

  /**
   * Oracle Logic:
   * We search for the definition of 'todayIsoUtc'. 
   * The finding states it is "uncontrollable" because it has no parameter to override.
   * If the function is still defined as `function todayIsoUtc(): string { ... }` 
   * (empty parameter list), the finding persists.
   */
  const functionMatch = content.match(/function\s+todayIsoUtc\s*\(\s*\)\s*\{/);
  
  // If the function definition takes no arguments and uses 'new Date()',
  // it is non-compliant with the testability principle.
  const hasInternalNewDate = /function\s+todayIsoUtc\s*\(\s*\)\s*\{[\s\S]*?new\s+Date\(\)/.test(content);

  const isViolating = functionMatch !== null && hasInternalNewDate;

  // The assertion: The implementation MUST NOT be the hard-coded one.
  // A compliant implementation will either take an argument or pull from a provider.
  expect(isViolating, `
    The 'todayIsoUtc' function in ${targetPath} still uses an uncontrollable 
    hard-coded 'new Date()'. Please refactor it to accept an optional date 
    parameter or inject a clock provider to allow testability.
  `).toBe(false);
});
