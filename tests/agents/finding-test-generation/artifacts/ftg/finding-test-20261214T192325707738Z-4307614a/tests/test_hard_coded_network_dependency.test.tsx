import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_hard_coded_network_dependency
 * 
 * Verifies that the component at `app/accounting/(records)/periods/page.tsx` does not
 * rely on hard-coded internal data fetching logic. The criterion for testability
 * requires that dependencies be injectable to allow mocking.
 * 
 * A compliant implementation should not call `fetch` directly inside the component
 * logic but should use an injected service or hook pattern that can be substituted
 * during testing. This test checks for the presence of direct `fetch` calls 
 * within the component file as a heuristic for this violation.
 */
it('test_hard_coded_network_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found: ${targetPath}`);
  }

  const fileContent = fs.readFileSync(targetPath, 'utf-8');

  // The violation is confirmed if the component performs direct network requests
  // using global 'fetch' inside its internal functions (e.g., fetchPeriods, handleCreate).
  // A compliant architecture would use a service layer or repository, avoiding raw 'fetch'.
  const hasHardcodedFetch = /fetch\(["']\/api\/accounting-periods["']/.test(fileContent);

  // Assertion: Fail if hard-coded network dependency is detected.
  // This forces the developer to extract the fetch logic into an injectable service.
  expect(
    hasHardcodedFetch,
    'Component encapsulates network fetching logic via hard-coded fetch() calls. Please extract to a service/repository to satisfy testability requirements.'
  ).toBe(false);
});
