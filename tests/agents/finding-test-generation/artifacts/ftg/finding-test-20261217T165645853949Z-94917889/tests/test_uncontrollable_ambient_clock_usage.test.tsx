import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_usage
 * 
 * Verification: Analyzes app/api/realtime/route.ts to ensure that it does not rely 
 * exclusively on the global `Date` object for time-sensitive logic, which prevents
 * time-based test determinism. 
 * 
 * The test checks if the component consumes the ambient `Date` directly in a way
 * that prevents injection (e.g., as part of a stream generation cycle). 
 * A compliant implementation should allow a clock provider or inject current time.
 */
it('test_uncontrollable_ambient_clock_usage', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // We look for direct instantiation of new Date() in the logic that affects 
  // the stream payload generation, confirming the observation that there is no
  // injection mechanism for the time source.
  const hasAmbientDateUsage = /new Date\(\)/.test(content);
  
  // The violation is the lack of a clock provider or injection mechanism.
  // We verify that 'new Date()' is present (violating) and that no dependency 
  // injection or clock configuration pattern is evident in the file.
  // The test expects this to be false in a compliant, refactored version.
  expect(
    hasAmbientDateUsage, 
    'Found direct usage of global "new Date()" in app/api/realtime/route.ts. The implementation should inject a clock provider.'
  ).toBe(false);
});
