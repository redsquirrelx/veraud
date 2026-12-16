import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for: Hard-coded Network Dependency
 * 
 * The accounting periods page performs direct `fetch` calls to an API endpoint
 * within its component logic. This makes it impossible to mock the data layer
 * or simulate error conditions during testing without resorting to complex 
 * network-level interception (e.g., MSW).
 * 
 * A compliant implementation should inject a repository or service (e.g., 
 * useAccountingPeriodsService()) that can be substituted in tests.
 */
it('test_hard_coded_network_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const content = await readFile(filePath, 'utf-8');

  // We look for direct usage of global `fetch` inside the component,
  // which indicates the lack of an injected service/repository dependency.
  const hasDirectFetch = /await\s+fetch\(["']\/api\/accounting-periods["']/.test(content);

  // The assertion passes if the code DOES NOT have hard-coded network calls.
  // It fails if the pattern is found, as that confirms the violation.
  expect(
    hasDirectFetch,
    'Component encapsulates network logic via direct fetch() calls. Please refactor to use an injectable service or repository for improved testability.'
  ).toBe(false);
});
