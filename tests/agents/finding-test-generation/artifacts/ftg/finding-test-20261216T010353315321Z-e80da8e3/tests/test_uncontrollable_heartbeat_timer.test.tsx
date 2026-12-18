import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_heartbeat_timer
 * 
 * Documentation Constraint: Components should allow the entries, states, dependencies 
 * and conditions needed to execute their documented behaviors to be established 
 * and varied by the test (Test-Controllability).
 * 
 * Justification: The target file 'app/api/realtime/route.ts' hard-codes a 'setInterval'
 * inside its 'start' method. This forces tests to rely on real-time wall-clock waits 
 * rather than allowing a mock scheduler or timer factory to advance time deterministically.
 * 
 * Compliance: A compliant implementation would inject a timer-provider dependency
 * (e.g., via a context or parameter) that defaults to the global 'setInterval' 
 * but can be overridden during tests.
 */
it('test_uncontrollable_heartbeat_timer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const code = await readFile(targetPath, 'utf-8');

  // Assert that the file exists and is being checked
  expect(code).toBeDefined();

  /**
   * Oracle: The code is strictly violating testability if it calls global 
   * 'setInterval' directly without abstraction, as this makes it impossible
   * to control the heartbeat timing in a unit test environment.
   * 
   * We search for the pattern: "setInterval(" which indicates a hard-coded
   * timer dependency not being injected through a mockable interface.
   */
  const hasHardcodedInterval = /setInterval\s*\(/g.test(code);

  // If the implementation is compliant, it will no longer use a naked 
  // global setInterval that is locked to the real-time clock.
  expect(
    hasHardcodedInterval,
    'Component uses a hard-coded setInterval directly. Inject a timer scheduler instead.'
  ).toBe(false);
});
