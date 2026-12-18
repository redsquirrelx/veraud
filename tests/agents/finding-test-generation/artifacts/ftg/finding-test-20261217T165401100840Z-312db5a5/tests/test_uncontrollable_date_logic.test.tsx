import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_uncontrollable_date_logic
 * 
 * Constraint: Components should allow the states and conditions needed to execute their 
 * behaviors to be established and varied by the test.
 * 
 * The 'todayIsoUtc' function in 'app/api/balance-sheet/route.ts' uses a hard-coded 
 * 'new Date()' to determine the default reporting date, preventing tests from 
 * simulating balance sheets for past or future periods when the 'hasta' parameter is missing.
 * 
 * This test uses AST-like analysis of the file content to verify if the function 
 * signature accepts an optional 'Date' parameter or a clock provider, which would 
 * satisfy the controllability requirement.
 */
it('test_uncontrollable_date_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app', 'api', 'balance-sheet', 'route.ts');
  
  // Verify file existence
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf8');

  /**
   * Oracle:
   * A controllable implementation of 'todayIsoUtc' should not rely solely on 'new Date()'
   * inside its body without allowing an override (i.e., it should have a parameter).
   * 
   * If the function remains `function todayIsoUtc(): string {`, it is not controllable.
   * If it is refactored to `function todayIsoUtc(date?: Date): string {` or similar, 
   * it passes the controllability constraint.
   */
  const functionSignatureRegex = /function\s+todayIsoUtc\(([^)]*)\)/;
  const match = content.match(functionSignatureRegex);

  if (!match) {
    throw new Error('Could not locate todayIsoUtc function definition');
  }

  const parameters = match[1].trim();

  // If parameters string is empty, it means no override is accepted.
  // This fails the controllability oracle.
  const isControllable = parameters.length > 0;

  expect(
    isControllable,
    `The function 'todayIsoUtc' in ${targetPath} is not testable because it accepts no parameters to override the clock. Refactor to accept an optional date/clock provider.`
  ).toBe(true);
});
