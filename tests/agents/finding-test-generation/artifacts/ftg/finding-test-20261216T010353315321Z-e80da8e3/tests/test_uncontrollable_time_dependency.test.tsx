import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { process } from 'node:process';

/**
 * Test: test_uncontrollable_time_dependency
 * 
 * This test verifies that the component `app/accounting/(records)/periods/page.tsx`
 * initializes its internal time state using the ambient system clock ('new Date()')
 * without providing a mechanism for dependency injection.
 * 
 * According to the finding "Uncontrollable Time Dependency", the component is tightly
 * coupled to the system time, preventing deterministic testing of different fiscal
 * periods. A compliant implementation should allow the injection of an optional
 * 'date' prop or context provider, whereas the current implementation hard-codes
 * 'new Date()' in the component body.
 */
it('test_uncontrollable_time_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const content = await readFile(filePath, 'utf-8');

  // Verify the component logic creates a dependency on the ambient system clock
  // by calling 'new Date()' directly during initialization.
  // The goal is to detect that this hard-coded dependency exists.
  const hasDirectSystemClockUsage = /const\s+now\s*=\s*new\s+Date\(\);/.test(content);

  // If the component has been fixed (e.g., using props or a provider), it should NOT
  // rely on the direct instantiation of the system Date within the component scope.
  // This assertion fails if the anti-pattern is present.
  expect(
    hasDirectSystemClockUsage,
    'Component still uses "new Date()" to derive time, preventing deterministic testing.'
  ).toBe(false);
});
