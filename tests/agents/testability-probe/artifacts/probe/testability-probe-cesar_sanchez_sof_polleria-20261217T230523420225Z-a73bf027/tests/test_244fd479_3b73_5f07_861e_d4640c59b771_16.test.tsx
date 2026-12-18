import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that no handler functions (like handleSaveProduct, 
 * handleToggleProductStatus, loadData) in ProductsCatalogPage invoke the 
 * global 'fetch' directly.
 * 
 * Strategy: Parse the AST of the component and find function declarations
 * or arrow functions used as handlers, then check if they contain CallExpressions
 * targeting 'fetch'.
 */
test('test_component_has_no_direct_fetch_in_handlers', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  const foundDirectFetch = new Set<string>();

  function visit(node: ts.Node) {
    // Look for variables that act as handler functions (e.g., const handleSaveProduct = async () => ...)
    if (ts.isVariableDeclaration(node) && node.name && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      if (name.startsWith('handle') || name === 'loadData') {
        checkNodeForFetch(node, name);
      }
    }
    ts.forEachChild(node, visit);
  }

  function checkNodeForFetch(node: ts.Node, handlerName: string) {
    let hasFetch = false;

    function findFetch(n: ts.Node) {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'fetch') {
        hasFetch = true;
      }
      ts.forEachChild(n, findFetch);
    }

    findFetch(node);
    if (hasFetch) {
      foundDirectFetch.add(handlerName);
    }
  }

  visit(sourceFile);

  // The condition fails if any handler function contains a direct 'fetch' call.
  // This indicates tight coupling to the network layer instead of using a service layer.
  const violations = Array.from(foundDirectFetch);
  
  expect(violations, `Found direct fetch usage in handlers: ${violations.join(', ')}. Please refactor to use an injected service.`).toHaveLength(0);
});
