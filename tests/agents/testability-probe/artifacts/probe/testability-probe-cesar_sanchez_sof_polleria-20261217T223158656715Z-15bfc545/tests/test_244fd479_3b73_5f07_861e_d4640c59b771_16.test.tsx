import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure ProductsCatalogPage does not contain hardcoded 'fetch' calls
 * that indicate lack of an injected service layer. 
 * 
 * Strategy: Analyze the AST of the component to detect direct 'fetch' invocations.
 * Direct use of the global 'fetch' within event handlers or hooks prevents
 * substituting the product service for testing purposes.
 */

test('test_product_component_uses_injected_service', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectFetch = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      // Check for global 'fetch' calls
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        hasDirectFetch = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  /**
   * The HEALTHY invariant: The component should use a service layer/provider,
   * not call 'fetch' directly in its logic.
   * If 'hasDirectFetch' is true, the unwanted condition persists.
   */
  expect(
    hasDirectFetch,
    'Component still performs direct network operations via global fetch instead of an injected service.'
  ).toBe(false);
});
