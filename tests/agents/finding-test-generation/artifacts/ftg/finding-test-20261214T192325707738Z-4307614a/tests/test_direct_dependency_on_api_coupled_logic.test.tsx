import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Test: test_direct_dependency_on_api_coupled_logic
 * 
 * Constraint: The component `app/sales/kitchen/products/page.tsx` performs operations (create, update, delete/deactivate)
 * directly via `fetch` calls to `/api/products` endpoints. This demonstrates a direct dependency on API-coupled logic,
 * failing the criterion that components should allow dependencies to be injected (e.g., via a service layer)
 * to enable testability. A compliant implementation would import a Service layer from `lib/services/products.service.ts`
 * instead of hardcoding `fetch` strings.
 */
it('test_direct_dependency_on_api_coupled_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not defined');
  }

  const componentPath = join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  const source = await readFile(componentPath, 'utf-8');

  // We look for direct usage of fetch with hardcoded API strings for product operations, 
  // which confirms the lack of an injected service layer.
  // The oracle fails if these direct dependencies exist in the component.
  const hasDirectApiCall = /fetch\s*\(['"`]\/api\/products/g.test(source);

  // Assertion: The component MUST NOT contain direct fetch calls to the products API.
  // This fails when the violation is present and passes once refactored to use a service injection.
  expect(
    hasDirectApiCall,
    'Component still contains direct fetch calls to /api/products, violating the requirement for an injectable service layer.'
  ).toBe(false);
});
