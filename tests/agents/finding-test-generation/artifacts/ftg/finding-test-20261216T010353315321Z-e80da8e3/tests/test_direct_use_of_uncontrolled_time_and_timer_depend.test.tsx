import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_direct_use_of_uncontrolled_time_and_timer_depend
 * 
 * Verifies that the app/api/realtime/route.ts component does not directly 
 * invoke global 'setInterval' or 'Date.now' within the 'start' method of 
 * its ReadableStream. Direct usage of these globals prevents deterministic 
 * time-based testing and violates the test-isolation principle by binding 
 * the component to the system clock and real-time execution.
 * 
 * A compliant implementation should inject a clock/timer abstraction (e.g.,
 * a custom scheduler or IClock interface) into the route handler.
 */
it('test_direct_use_of_uncontrolled_time_and_timer_depend', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // We analyze the 'start' method implementation within the GET handler.
  // We look for direct calls to the forbidden globals which prevent injection.
  const hasSetInterval = /start\(controller\)\s*\{[\s\S]*?setInterval\(/;
  const hasDateNow = /start\(controller\)\s*\{[\s\S]*?Date\.now\(\)/;

  const violations = [];
  if (hasSetInterval.test(content)) {
    violations.push('Direct call to global setInterval found in ReadableStream.start');
  }
  if (hasDateNow.test(content)) {
    violations.push('Direct call to global Date.now() found in ReadableStream.start');
  }

  // The assertion succeeds if NO violations are found (i.e., time/timers are abstracted)
  // It fails if the pattern matching reveals the forbidden direct usage.
  expect(violations, `Found forbidden direct time/timer dependencies: ${violations.join('; ')}`).toHaveLength(0);
});
