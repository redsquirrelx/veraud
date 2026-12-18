import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_direct_dependency_on_api_coupled_logic
 * 
 * Verifies that the Product Catalog page component does not directly call fetch to external API endpoints.
 * Instead, it should rely on an injected service layer as per the design requirement 
 * defined in the architecture migration specs (Unified Products Service).
 * 
 * A compliant implementation should not contain direct fetch calls like `fetch('/api/products'...)` 
 * within the component code, as this couples the component to the concrete API implementation,
 * hindering testability and maintainability.
 */
it('test_direct_dependency_on_api_coupled_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT environment variable not set');
  }

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  
  // Assert the file exists
  expect(fs.existsSync(componentPath), `Component ${componentPath} should exist`).toBe(true);

  const content = fs.readFileSync(componentPath, 'utf-8');

  /**
   * We search for direct 'fetch' invocations targeting '/api/products' or similar.
   * A clean implementation should use a service abstraction (e.g., productProvider or similar context).
   * Presence of such hardcoded URLs indicates a violation of test-controllability.
   */
  const directFetchPatterns = [
    /fetch\(['"`]\/api\/products/g,
    /fetch\(['"`]\/api\/products\//g
  ];

  const hasViolation = directFetchPatterns.some(pattern => pattern.test(content));

  // The assertion passes when the component does NOT contain direct API-coupled fetch calls.
  // If the implementation is refactored to use a service, this test will pass.
  expect(
    hasViolation, 
    'The component directly depends on API-coupled logic (detected "fetch(/api/products")'
  ).toBe(false);
});
