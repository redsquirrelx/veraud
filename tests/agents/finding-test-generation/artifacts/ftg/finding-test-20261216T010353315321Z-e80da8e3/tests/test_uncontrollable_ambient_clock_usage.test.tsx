import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_usage
 * 
 * Verifies that the real-time stream generation logic does not hard-code dependency on 
 * the system's global ambient clock (new Date()). 
 * 
 * The current implementation uses 'new Date()' inside the ReadableStream's start method, 
 * which makes the output non-deterministic and impossible to unit test with fixed 
 * timestamps. A compliant implementation should allow injecting a time provider or 
 * passing the timestamp as an argument to the generator.
 * 
 * This test fails if it detects the direct instantiation of the global Date object 
 * within the GET route handler of the target component, as this confirms the 
 * lack of time-controllability.
 */
it('test_uncontrollable_ambient_clock_usage', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  
  // Verify file existence to ensure we are analyzing the correct subject
  const content = await readFile(targetPath, 'utf-8');
  expect(content).toBeDefined();

  // Oracle: The test measures if the component relies on the global 'new Date()'
  // for generating timestamps in the stream logic. 
  // Finding: Uncontrollable ambient clock usage.
  // We check for the presence of the problematic pattern.
  const hasAmbientClockUsage = /new Date\(\)/.test(content);
  
  // If usage is found, the property does not hold (test fails).
  // If the implementation is refactored (e.g., using a provider), this will pass.
  expect(
    hasAmbientClockUsage,
    'Component uses global `new Date()` which prevents deterministic testing. Inject a clock provider instead.'
  ).toBe(false);
});
