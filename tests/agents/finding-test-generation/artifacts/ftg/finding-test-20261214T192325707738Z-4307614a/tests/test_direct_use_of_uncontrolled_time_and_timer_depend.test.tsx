import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for 'Direct use of uncontrolled time and timer dependencies'.
 * 
 * The constraint requires that components avoid direct coupling to global time/timer
 * APIs (setInterval, Date.now) to ensure testability. This module scans the target 
 * file for direct invocations of these global functions, which, if found, prevent 
 * injecting controlled clock/timer behaviors during unit testing.
 * 
 * A compliant implementation should use a dependency-injected timer or clock provider.
 */

it('test_direct_use_of_uncontrolled_time_and_timer_depend', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const sourceCode = await readFile(targetPath, 'utf-8');

  // We check for direct references to setInterval and Date.now() within the file.
  // The presence of these indicates a lack of abstraction for the heartbeat.
  const hasInterval = /setInterval\s*\(/g.test(sourceCode);
  const hasDateNow = /Date\.now\(\)/g.test(sourceCode);

  // Assertion: The violation exists if these globals are used directly.
  // A fix would involve defining an interface (e.g., { setInterval: ..., now: ... })
  // and referencing it via a passed-in or module-scope provider rather than globals.
  const isViolating = hasInterval || hasDateNow;

  expect(
    isViolating,
    'The file app/api/realtime/route.ts directly uses global setInterval or Date.now(), ' +
    'violating the requirement for an injectable timer/clock abstraction for testability.'
  ).toBe(false);
});
