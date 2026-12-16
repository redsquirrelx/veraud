import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_direct_dependency_on_api_coupled_logic
 * 
 * Verifies that the UI component `app/sales/kitchen/products/page.tsx` directly performs 
 * HTTP fetch calls to internal API routes (e.g., "/api/products") instead of leveraging 
 * an injectable service layer. 
 * 
 * Documentation (specs/049-migracion-arquitectura-dominio-compras-inventario/spec.md) defines 
 * a unified products service (`lib/services/products.service.ts`) for these operations. 
 * High coupling to `fetch` calls makes unit testing impossible without network/global mocks.
 * 
 * A compliant implementation would import a service/hook that abstracts these calls.
 */
it('test_direct_dependency_on_api_coupled_logic', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  
  // Verify file existence
  expect(fs.existsSync(componentPath), `Component file missing at ${componentPath}`).toBe(true);

  const sourceContent = fs.readFileSync(componentPath, 'utf8');

  /**
   * The violation consists of the component directly invoking `fetch()` against 
   * the API endpoint paths described in the Service requirements.
   * 
   * We assert that the component still contains direct fetch calls to /api/products,
   * indicating the service layer is NOT being used (or the dependency is direct).
   */
  const directFetchPattern = /fetch\s*\(\s*["']\/api\/products/g;
  const hasDirectDependency = directFetchPattern.test(sourceContent);

  // If the violation is present, the test fails (indicating bad design).
  // A fix would remove these direct calls in favor of a Service injection.
  expect(
    hasDirectDependency, 
    'Found direct dependency on /api/products fetch in UI component. Component should be refactored to use an injectable service layer.'
  ).toBe(false);
});
