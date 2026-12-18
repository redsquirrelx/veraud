import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verifies that the 'send' function in ScheduleDialogs.tsx is not hard-coded
 * to use the global 'fetch' API directly, which prevents dependency injection.
 * 
 * The violation occurs if the file contains the literal string "fetch(" inside 
 * the scope of a function defined as "async function send".
 */
it('test_uncontrolled_global_fetch_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/hr/schedules/ScheduleDialogs.tsx');
  
  // Ensure the file exists
  expect(fs.existsSync(targetPath), `Target file ${targetPath} should exist`).toBe(true);

  const content = fs.readFileSync(targetPath, 'utf8');

  // Locate the 'send' function implementation
  // We look for the function definition and check if it calls 'fetch'
  // A clean implementation should either not exist in the component file (it should be imported)
  // or it should accept a fetcher as an argument.
  const sendFunctionMatch = content.match(/async function send\([^)]*\)[\s\S]*?\{([\s\S]*?)\}/);
  
  if (!sendFunctionMatch) {
    throw new Error('NOT_VERIFIABLE: Could not find the "send" function in ScheduleDialogs.tsx');
  }

  const sendFunctionBody = sendFunctionMatch[1];

  // The oracle: The function is forbidden from calling global 'fetch' directly.
  // It should ideally be refactored to accept a custom fetcher or be moved out.
  const callsGlobalFetch = /fetch\(/.test(sendFunctionBody);

  expect(
    callsGlobalFetch,
    "The 'send' function in ScheduleDialogs.tsx directly calls global 'fetch', violating testability constraints."
  ).toBe(false);
});
