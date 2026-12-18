import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_usage
 * 
 * This test verifies that the stream generation logic in `app/api/realtime/route.ts` 
 * does not rely exclusively on the global ambient `new Date()` or `Date.now()`.
 * 
 * The property "Controllable clock" requires that time-dependent logic (like 
 * `connectedAt` timestamps or heartbeat events) can be influenced by an injectable 
 * clock or a passed-in reference time, rather than hardcoding a dependency on the 
 * system's global wall clock. 
 * 
 * If the source code contains direct calls to `new Date()` or `Date.now()` within 
 * the stream controller logic without any mechanism for time injection, 
 * the test fails to ensure maintainability and testability as per the finding.
 */
it('test_uncontrollable_ambient_clock_usage', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  
  // Verify file existence
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  /**
   * Oracle Logic:
   * The current implementation uses:
   * 1. `new Date().toISOString()` inside the `start()` method.
   * 2. `Date.now()` inside the `setInterval()` heartbeat.
   * 
   * A compliant implementation would either accept a clock provider as a dependency
   * or allow the controller to receive a time reference via a constructor or closure.
   * 
   * We assert that there exists an abstraction layer (like a 'clock' object or 
   * a functional parameter) to verify the component is not purely coupled to 
   * the ambient global `Date` object.
   */
  const hasClockDependencyInjection = /import.*clock/i.test(content) || 
                                     /clock\.(now|getDate)/.test(content);

  const usesDirectGlobalDate = /new Date\(\)/.test(content) || /Date\.now\(\)/.test(content);

  // The oracle asserts that if it uses the global date, it must also have 
  // been refactored to support DI or a controlled time provider.
  // In the current violating state, the component relies solely on global Date.
  const isCompliant = !usesDirectGlobalDate || hasClockDependencyInjection;

  expect(
    isCompliant,
    "The component must not rely on the global ambient clock (new Date()/Date.now()) without an injection mechanism."
  ).toBe(true);
});
