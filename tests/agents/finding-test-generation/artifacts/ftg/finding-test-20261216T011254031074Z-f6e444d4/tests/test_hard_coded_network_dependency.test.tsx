import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_hard_coded_network_dependency
 * 
 * Verifies that the component does not encapsulate network fetching logic internally.
 * The documented constraint requires that components inject services or repositories 
 * to handle data fetching, allowing for easier mocking and testability.
 * 
 * We check this by analyzing the source code for the presence of the `fetch` API 
 * usage within the main component function, which indicates the logic is 
 * hard-coded rather than delegated to an injectable service.
 */
it('test_hard_coded_network_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');

  // Verify file existence
  if (!fs.existsSync(filePath)) {
    throw new Error(`Target file not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  /**
   * Violation Criterion: The presence of direct `fetch("/api/...")` calls 
   * inside the component file confirms it has a hard-coded network dependency 
   * instead of using a service/repository injection pattern.
   * 
   * A compliant implementation would either not use `fetch` at all 
   * (because it consumes a service injected via props/context) 
   * or import a service class/object that abstracts these calls.
   */
  const hasDirectFetch = /fetch\s*\(\s*["'`]\/api\//.test(content);

  expect(
    hasDirectFetch,
    'Violation: Component has hard-coded network dependency (direct fetch call found). ' +
    'Recommendation: Extract logic into an injectable service or repository.'
  ).toBe(false);
});
