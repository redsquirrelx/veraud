import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test: test_hard_coded_network_dependency
 * 
 * This test verifies that the AccountingPeriodsPage component does not encapsulate
 * data fetching logic internally as a raw `fetch` call, which would prevent
 * dependency injection (e.g., passing a repository or service).
 * 
 * The test parses the source code and asserts that the `fetch` function is not
 * directly invoked within the component's methods (fetchPeriods, handleCreate).
 * A compliant implementation should delegate these calls to an injectable
 * service, which would remove direct `fetch` references from the component file.
 */
it('test_hard_coded_network_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT environment variable not set');
  }

  const filePath = join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (err) {
    throw new Error(`Target file not found at ${filePath}: ${err}`);
  }

  // Check for hard-coded 'fetch' calls which imply network dependency coupling.
  // The goal is to enforce that the component is decoupled from the browser/native
  // fetch API in favor of an injected service/repository.
  const hasFetchDependency = /await fetch\s*\(/g.test(content);

  // The assertion fails if the component is found to be tightly coupled to 
  // the 'fetch' API, violating the testability/maintainability constraint.
  expect(
    hasFetchDependency,
    'Violation: The component has a hard-coded network dependency via direct fetch() calls. ' +
    'Please extract the data fetching logic into an injectable service or repository.'
  ).toBe(false);
});
