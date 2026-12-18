import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_uncontrollable_heartbeat_timer
 * 
 * Criterion: Components should allow the entries, states, dependencies and conditions
 * needed to execute their documented behaviors to be established and varied by the test.
 * 
 * Justification: The target file `app/api/realtime/route.ts` hard-codes `setInterval` 
 * to handle heartbeats. Because this timer is internal and not injected (e.g., via a 
 * TimerFactory or Clock interface), it cannot be manipulated by testing utilities 
 * like `vi.useFakeTimers()`. This test verifies that the implementation is 
 * "uncontrollable" by checking that the code directly instantiates `setInterval` 
 * rather than delegating to an injectable dependency.
 * 
 * A compliant implementation would involve passing an object with a `setInterval` 
 * method or using a timer library that supports dependency injection, thus allowing
 * this check to pass by not finding the raw `setInterval` call in the handler.
 */
it('test_uncontrollable_heartbeat_timer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // We look for the presence of a hardcoded, non-injected setInterval within the GET handler.
  // The oracle asserts that the raw use of setInterval is present in the violating implementation.
  // A refactored version would inject the timer, removing this direct call.
  const hasHardcodedInterval = /heartbeatTimer\s*=\s*setInterval\(/m.test(content);

  // If the heartbeat timer is hardcoded, the test fails (indicating the violation).
  // When a compliant solution (dependency injection) is implemented, this should be false.
  expect(
    hasHardcodedInterval, 
    'Found hardcoded setInterval in app/api/realtime/route.ts. Heartbeat timing must be injected to allow test control.'
  ).toBe(false);
});
