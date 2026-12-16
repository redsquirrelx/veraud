import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for "Direct use of uncontrolled time and timer dependencies".
 * 
 * The constraint requires that components avoid direct reliance on global browser/Node.js 
 * APIs (setInterval, Date.now) for heartbeat functionality. This allows for injection 
 * of a mock clock/timer, facilitating deterministic testing.
 * 
 * The test parses the source code of `app/api/realtime/route.ts` to ensure these
 * global functions are not used directly within the `start` method.
 * 
 * If a compliant implementation is provided (using an abstraction), the code will not contain 
 * these direct calls, and the check will pass.
 */
it('test_direct_use_of_uncontrolled_time_and_timer_depend', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = join(repoRoot, 'app/api/realtime/route.ts');
  const content = await readFile(targetPath, 'utf-8');

  // We look for the start method block.
  // The forbidden pattern is the direct call of setInterval and Date.now()
  // within the logic of the stream's start handler.
  const startMethodMatch = content.match(/start\(controller\)\s*\{([\s\S]*?)\n\s*\},/);
  
  if (!startMethodMatch) {
    throw new Error('Could not find start method definition in app/api/realtime/route.ts');
  }

  const startMethodBody = startMethodMatch[1];

  // The assertion checks that the heartbeat logic relies on a mockable interface 
  // or abstraction instead of raw global setInterval and Date.now().
  // If the implementation is fixed, these tokens should not appear in the start body.
  const usesDirectInterval = /setInterval\s*\(/.test(startMethodBody);
  const usesDirectDateNow = /Date\.now\(\)/.test(startMethodBody);

  const isViolating = usesDirectInterval || usesDirectDateNow;

  expect(
    isViolating,
    'Component directly uses global setInterval or Date.now(). Refactor to inject a Clock/Timer interface.'
  ).toBe(false);
});
