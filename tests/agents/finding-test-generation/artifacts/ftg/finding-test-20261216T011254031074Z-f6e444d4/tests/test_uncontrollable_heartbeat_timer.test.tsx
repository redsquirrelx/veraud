import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_heartbeat_timer
 * 
 * This test verifies the maintainability constraint regarding testability.
 * The component 'app/api/realtime/route.ts' implements a heartbeat mechanism
 * using a hard-coded 'setInterval' call. This creates a testability issue
 * because the timer cannot be injected or mocked by standard test suites,
 * forcing real-time waits.
 * 
 * A compliant implementation should allow the injection of a timer factory
 * or scheduler (e.g., passing a custom setTimeout/setInterval implementation)
 * to control the passage of time.
 * 
 * We verify this by analyzing the source code for hard-coded 'setInterval'
 * usage within the route handler, which violates the controllability principle.
 */

it('test_uncontrollable_heartbeat_timer', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const targetFilePath = path.join(repoRoot, 'app', 'api', 'realtime', 'route.ts');

  // Ensure file exists
  expect(fs.existsSync(targetFilePath)).toBe(true);

  const content = fs.readFileSync(targetFilePath, 'utf-8');

  /**
   * Oracle Logic:
   * The finding indicates the presence of an uncontrollable 'setInterval'.
   * If the code contains an raw 'setInterval' within the scope of the 
   * route handler (specifically in the start() block of the ReadableStream), 
   * it confirms the lack of dependency injection/controllability.
   * 
   * A fix would involve moving away from the global 'setInterval' to an
   * injectable scheduler instance. We assert that it currently uses the global/hard-coded
   * pattern, meaning the "uncontrollable" violation is present (FAIL) until corrected.
   */

  // Regex to detect the hard-coded setInterval in the stream start
  const heartbeatPattern = /heartbeatTimer\s*=\s*setInterval\s*\(/;

  const isViolating = heartbeatPattern.test(content);

  // If this evaluates to TRUE (violating), the test fails to notify the developer.
  // When they refactor to use an injected dependency, the test will PASS.
  expect(
    isViolating,
    'Violation found: Heartbeat timer is hard-coded using setInterval and cannot be controlled by tests.'
  ).toBe(false);
});
