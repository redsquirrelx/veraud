import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * test_uncontrollable_date_logic
 * 
 * Verifies that the 'todayIsoUtc' logic inside 'app/api/balance-sheet/route.ts'
 * does not force a hard-coded 'new Date()' that prevents testability.
 * 
 * The violation occurs if the component internally invokes 'new Date()' without 
 * supporting dependency injection or parameterization for the date, forcing the 
 * system clock to be the only source of truth.
 * 
 * This test uses static analysis of the source code to ensure that the function 
 * is either removed, renamed, or refactored to accept an optional 'date' argument, 
 * as simple mocks on 'global.Date' are often fragile in modern Node environments 
 * and do not fix the architectural design flaw.
 */
it('test_uncontrollable_date_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(filePath, 'utf-8');

  // Verify file existence
  expect(content).toBeDefined();

  /**
   * Oracle: The 'todayIsoUtc' function must be refactored to allow date injection.
   * A compliant signature would look like: function todayIsoUtc(date?: Date): string
   * The current non-compliant signature is: function todayIsoUtc(): string
   * 
   * If the function signature still lacks parameters, the design remains uncontrollable.
   */
  const functionSignatureRegex = /function\s+todayIsoUtc\(\s*\)\s*:/;
  
  const isViolating = functionSignatureRegex.test(content);

  // If this assertion fails, it means the developer has successfully refactored 
  // 'todayIsoUtc' to accept an argument (e.g., todayIsoUtc(now: Date = new Date())).
  expect(isViolating, 'The function todayIsoUtc remains hard-coded to internal system clock (new Date()) and lacks a parameter for date injection.').toBe(false);
});
