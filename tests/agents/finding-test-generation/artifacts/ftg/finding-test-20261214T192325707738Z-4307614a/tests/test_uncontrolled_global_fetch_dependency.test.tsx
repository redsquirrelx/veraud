import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for: Uncontrolled global fetch dependency.
 * 
 * The constraint: The component 'ScheduleDialogs.tsx' relies on a module-level 
 * 'send' function that directly invokes 'fetch'. This hard-coded dependency 
 * prevents dependency injection and makes the module difficult to test 
 * without manipulating the global environment.
 * 
 * Strategy: Analyze the source code to ensure that 'send' calls 'fetch' 
 * and verify it lacks any mechanism (like a constructor, context provider, 
 * or prop injection) for custom transport providers.
 */
it('test_uncontrolled_global_fetch_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  const content = await readFile(filePath, 'utf-8');

  // Verify the existence of the problematic 'send' function definition
  const sendFunctionRegex = /async function send\(url: string, method: string, body\?:\s*unknown\)/;
  expect(content, 'Component should contain a module-level send function').toMatch(sendFunctionRegex);

  // Assert that 'send' calls global fetch directly
  const fetchCallRegex = /const res = await fetch\(url, \{/;
  expect(content, 'The send function must call global fetch directly').toMatch(fetchCallRegex);

  // Check for the lack of Dependency Injection mechanisms.
  // A clean, injectable version would likely define a 'fetcher' type or 
  // accept it as an argument/prop. We assert that 'send' captures no such 
  // parameter and remains a static module-scoped closure.
  const hasDependencyInjection = /fetcher:|apiClient:|transport:/.test(content);
  
  // The test fails (violates property) if the code shows no signs of DI/injectable transport.
  // We expect this to fail in the current implementation (violation).
  // Once refactored, the component should expose an interface or prop that 
  // makes 'fetch' replaceable.
  expect(hasDependencyInjection, 'Module-level send function has no DI mechanism for fetcher').toBe(true);
});
