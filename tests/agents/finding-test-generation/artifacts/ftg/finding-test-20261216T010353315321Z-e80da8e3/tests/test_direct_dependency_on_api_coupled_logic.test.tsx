import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_direct_dependency_on_api_coupled_logic
 * 
 * Verifies that the Product Catalog page component does not directly perform 
 * raw `fetch` calls to the API, which violates the requirement for an 
 * injectable service layer (`lib/services/products.service.ts`).
 * 
 * A compliant implementation should use the service methods (e.g., listProducts, 
 * createProduct) instead of hardcoded strings like '/api/products'.
 */
it('test_direct_dependency_on_api_coupled_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  
  // Verify file existence
  if (!fs.existsSync(componentPath)) {
    throw new Error(`NOT_VERIFIABLE: Component file not found at ${componentPath}`);
  }

  const content = fs.readFileSync(componentPath, 'utf8');

  /**
   * Oracle: The component performs operations by calling `fetch('/api/products...')`.
   * Compliance requires refactoring to use a service layer.
   * This test fails if it detects direct fetch calls to the product API endpoint,
   * indicating the UI remains tightly coupled to the implementation details of the API.
   */
  const fetchPattern = /fetch\s*\(\s*['"`]\/api\/products/g;
  const matches = content.match(fetchPattern);

  // Assertion: If matches are found, it confirms the component is directly coupled to API logic.
  // The test passes when the component is refactored to remove these direct calls.
  expect(
    matches,
    `Component ${componentPath} contains direct API coupling (found: ${matches?.length ?? 0} instances). Expected 0 occurrences of 'fetch("/api/products")'.`
  ).toBeNull();
});
