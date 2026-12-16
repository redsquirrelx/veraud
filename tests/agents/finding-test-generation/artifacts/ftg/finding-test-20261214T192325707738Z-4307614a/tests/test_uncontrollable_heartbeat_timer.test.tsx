import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_heartbeat_timer
 * 
 * Verifies that the real-time API route does not use hard-coded, untestable setInterval timers.
 * 
 * Criterion: "Components should allow the entries, states, dependencies and conditions needed 
 * to execute their documented behaviors to be established and varied by the test."
 * 
 * A compliant implementation should inject a timer provider (e.g., a custom scheduler) 
 * instead of invoking the global `setInterval` directly within the route handler, 
 * which makes it impossible to control the heartbeat timing in isolation.
 */
it('test_uncontrollable_heartbeat_timer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/realtime/route.ts');
  
  // Verify file existence
  expect(fs.existsSync(targetPath), `Target file ${targetPath} must exist`).toBe(true);

  const content = fs.readFileSync(targetPath, 'utf-8');

  /**
   * Oracle: The heartbeat timer must NOT be a hard-coded call to global `setInterval`.
   * A design that allows for test-controllability should abstract time via an injected 
   * scheduler or factory. Finding a raw `setInterval` inside the `start` function 
   * of the ReadableStream indicates direct dependency on the global runtime timer.
   */
  const hasHardcodedSetInterval = /heartbeatTimer\s*=\s*setInterval\s*\(/;

  // If this regex matches, it confirms the presence of the violating implementation pattern.
  // The assertion fails if the pattern is found (violation) and passes if it is removed 
  // (i.e., replaced by an injectable timer mechanism).
  expect(
    hasHardcodedSetInterval.test(content),
    'Found hard-coded setInterval in route handler. Expected an injectable scheduler to allow for test-controllability.'
  ).toBe(false);
});
