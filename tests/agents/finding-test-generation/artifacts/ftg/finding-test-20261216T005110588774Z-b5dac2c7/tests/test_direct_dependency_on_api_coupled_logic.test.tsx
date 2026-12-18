import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for direct dependency on API-coupled logic.
 * 
 * The constraint requires that UI components interact with a product service layer
 * (lib/services/products.service.ts) rather than performing direct network calls
 * via `fetch('/api/products')`.
 * 
 * This test parses the target component source code to detect the presence of 
 * direct 'fetch' calls within the component, which indicates a violation of 
 * the requirement to use an injectable service layer.
 */
it('test_direct_dependency_on_api_coupled_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable is not set');
  }

  const componentPath = join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  
  let sourceCode: string;
  try {
    sourceCode = await readFile(componentPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target component at ${componentPath}`);
  }

  // The violation is defined by the component performing direct fetch operations 
  // instead of utilizing the defined Unified Products Service.
  // We check if the component contains direct fetch calls which represent the API coupling.
  const hasDirectFetch = /fetch\s*\(['"`]\/api\/products/g.test(sourceCode);

  // The oracle asserts that direct fetch calls should be absent if the component 
  // has been refactored to use an injectable service layer.
  expect(
    hasDirectFetch,
    'Component still contains direct fetch calls to /api/products, indicating a direct dependency on API-coupled logic.'
  ).toBe(false);
});
