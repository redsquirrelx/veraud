import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Enforce dependency injection for product operations.
 * 
 * The target component (ProductsCatalogPage) currently uses global 'fetch' inside 
 * handlers (handleSaveProduct, loadData, handleToggleProductStatus).
 * 
 * The verifier performs static analysis to ensure that no direct 'fetch' call 
 * exists within the component's function scope, suggesting that service logic 
 * has been externalized.
 */

test('test_component_lacks_service_injection', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  if (!fs.existsSync(componentPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${componentPath}`);
  }

  const source = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', source, ts.ScriptTarget.Latest, true);

  const fetchCalls: ts.CallExpression[] = [];

  function visit(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'fetch'
    ) {
      // Check if this fetch is inside a function definition typical of handlers
      let parent: ts.Node | undefined = node.parent;
      while (parent) {
        if (
          ts.isFunctionDeclaration(parent) ||
          ts.isArrowFunction(parent) ||
          ts.isFunctionExpression(parent)
        ) {
          fetchCalls.push(node);
          break;
        }
        parent = parent.parent;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If fetchCalls is empty, the component is no longer directly coupled to global fetch.
  // The test passes if no hardcoded fetch calls are found.
  expect(
    fetchCalls.length,
    `Direct usage of global 'fetch' detected in ${fetchCalls.length} locations. Refactor to use an injected service interface.`
  ).toBe(0);
});
