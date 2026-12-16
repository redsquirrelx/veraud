import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for: Uncontrollable Time Dependency
 * 
 * The component 'app/accounting/(records)/periods/page.tsx' contains an 
 * uncontrollable time dependency by instantiating 'new Date()' directly 
 * within the component body. This prevents deterministic testing of 
 * fiscal period logic.
 * 
 * Compliant implementations should accept a clock provider (or inject 
 * date via props/context), allowing the test to verify behavior for 
 * arbitrary dates.
 */
it('test_uncontrollable_time_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set.');
  }

  const filePath = join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Unable to read file at ${filePath}`);
  }

  // Check for the usage of hardcoded 'new Date()' in the component body.
  // The goal is to enforce that the component should NOT rely on the ambient system clock
  // at the root level of the function, as it makes testing impossible without mocking
  // the global Date object (which is brittle and often discouraged).
  const hasHardcodedDate = /const\s+now\s*=\s*new\s+Date\(\)/.test(content);

  // Assertion: The check fails if the hardcoded 'new Date()' initialization exists.
  // A corrected implementation would remove this initialization and instead use a
  // dependency-injected value or a provider context.
  expect(
    hasHardcodedDate, 
    'Found hardcoded "new Date()" in AccountingPeriodsPage. This prevents deterministic testing of fiscal periods.'
  ).toBe(false);
});
