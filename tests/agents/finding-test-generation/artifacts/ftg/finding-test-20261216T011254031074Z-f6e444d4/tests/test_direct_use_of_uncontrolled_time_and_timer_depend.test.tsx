import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_direct_use_of_uncontrolled_time_and_timer_depend
 * 
 * Verifies that the component at 'app/api/realtime/route.ts' does not directly 
 * invoke global 'setInterval' or 'Date.now()' within the ReadableStream start method. 
 * This ensures that time-based dependencies are abstracted or injectable, fulfilling 
 * the testability and maintainability requirements for heartbeat logic.
 */
it('test_direct_use_of_uncontrolled_time_and_timer_depend', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = join(repoRoot, 'app/api/realtime/route.ts');
  const content = await readFile(filePath, 'utf-8');

  // We analyze the ReadableStream definition block. 
  // A compliant implementation should not find global timer/date access within the scope.
  // This regex looks for the start() method block and detects usage of forbidden globals.
  const streamStartMatch = content.match(/start\(controller\) \{([\s\S]*?)\},/);
  
  if (!streamStartMatch) {
    throw new Error('Could not locate start() method in ReadableStream definition');
  }

  const startMethodBody = streamStartMatch[1];

  const usesInterval = /setInterval\(/.test(startMethodBody);
  const usesDateNow = /Date\.now\(\)/.test(startMethodBody);

  // The oracle asserts that if these are present, the test fails (violating encapsulation).
  // A corrected implementation should use an injected clock/timer utility.
  const isCompliant = !usesInterval && !usesDateNow;

  expect(isCompliant, `
    Violation: Component uses hardcoded global time/timer APIs directly in the stream lifecycle.
    - Found setInterval: ${usesInterval}
    - Found Date.now(): ${usesDateNow}
    Recommendation: Refactor to use an injected Timer/Clock service.
  `).toBe(true);
});
