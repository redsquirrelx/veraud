import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrolled_global_fetch_dependency
 * 
 * Verifies that the 'send' function in ScheduleDialogs.tsx is not hard-coded 
 * to use the global 'fetch' API, which hinders testability.
 * 
 * Compliant implementation: The component should allow injecting a fetcher 
 * (or use a client service) instead of relying on a module-scoped 'send' 
 * function that calls global 'fetch' directly.
 */
it('test_uncontrolled_global_fetch_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // We look for a module-level 'async function send' that contains a call to 'fetch('.
  // If this exists, the dependency is hard-coded and uncontrolled.
  // A refactored version would likely remove this function or move it to a 
  // service/hook that can be mocked/injected.
  
  const hasModuleLevelSend = /async\s+function\s+send\s*\(.*?\)\s*\{[\s\S]*?fetch\(/.test(content);

  // The assertion passes if the 'send' function is NOT defined locally 
  // with a hard-coded direct 'fetch' call.
  expect(
    hasModuleLevelSend, 
    "Violation found: 'send' function defined locally with hard-coded global 'fetch' dependency."
  ).toBe(false);
});
