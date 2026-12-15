import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_date_logic
 * 
 * Verifies that the 'todayIsoUtc' function in 'app/api/balance-sheet/route.ts'
 * does not rely on a hard-coded 'new Date()' call that prevents dependency injection
 * or clock control.
 * 
 * As per the documented constraint, components should allow state/conditions 
 * to be established by the test. A hard-coded 'new Date()' is a violation of this 
 * as it couples the logic to the wall-clock.
 */
it('test_uncontrollable_date_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/balance-sheet/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // Assert that the file exists and was read
  expect(content).toBeDefined();
  expect(content.length).toBeGreaterThan(0);

  /**
   * Oracle: The code must not contain a self-contained 'todayIsoUtc' that is 
   * hard-locked to 'new Date()'. We verify this by checking for the presence 
   * of a parameter in the definition of todayIsoUtc.
   * 
   * If the function signature is `todayIsoUtc()`, it is coupled.
   * If it is `todayIsoUtc(date?: Date)`, it allows injection.
   */
  const functionMatch = content.match(/function todayIsoUtc\(([^)]*)\)/);
  
  if (!functionMatch) {
    throw new Error('Could not locate todayIsoUtc function definition');
  }

  const parameters = functionMatch[1].trim();

  // The oracle asserts that parameters must be allowed to inject a date.
  // A compliant implementation will have a parameter (e.g., date?: Date).
  const isCompliant = parameters.length > 0;

  expect(isCompliant, `
    Violation: 'todayIsoUtc' is defined as 'todayIsoUtc(${parameters})'.
    It must accept an optional date parameter to be test-controllable.
  `).toBe(true);
});
