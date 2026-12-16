import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrolled_global_fetch_dependency
 * 
 * Verifies that the 'send' function in 'app/hr/schedules/ScheduleDialogs.tsx' 
 * does not directly rely on the global 'fetch' without an injection mechanism.
 * 
 * The violation occurs because 'send' is defined as a module-level function
 * that calls 'fetch' directly (e.g., `await fetch(url, ...)`).
 * 
 * A corrected implementation would require dependency injection (e.g., passing
 * an 'apiClient' or 'fetcher' function as a prop or context provider) 
 * instead of hard-coding the global fetch call inside a locally defined 'send' function.
 */
it('test_uncontrolled_global_fetch_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  // Verify file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = await fs.promises.readFile(filePath, 'utf-8');

  // The oracle: Search for the 'send' function definition and check if it uses
  // the global 'fetch' directly. The violation is a direct invocation of 'fetch'
  // inside the locally defined 'send' function scope.
  
  const sendFunctionMatch = content.match(/async function send\(.*?\)\s*\{([\s\S]*?)\}/);
  
  if (!sendFunctionMatch) {
    throw new Error('NOT_VERIFIABLE: Could not locate the send function in ScheduleDialogs.tsx');
  }

  const sendFunctionBody = sendFunctionMatch[1];

  // The condition: if it contains a naked call to 'fetch', it fails the testability criterion.
  // A refactored version would likely pass an optional fetcher or use a service injection.
  const hasGlobalFetch = /fetch\(/.test(sendFunctionBody);
  
  // If we find 'fetch' in the local scope, the dependency is uncontrolled.
  expect(hasGlobalFetch, 
    'Found hard-coded global fetch call in "send" function. ' +
    'The "send" function must be refactored to support dependency injection ' +
    'of the fetcher to satisfy the testability requirement.'
  ).toBe(false);
});
