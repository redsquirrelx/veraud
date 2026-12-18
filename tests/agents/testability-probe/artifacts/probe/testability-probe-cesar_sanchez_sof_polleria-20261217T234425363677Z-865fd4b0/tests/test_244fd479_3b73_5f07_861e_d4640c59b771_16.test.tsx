import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Ensure that ProductsCatalogPage does not couple directly to global fetch.
 * This test uses the TypeScript Compiler API to scan the AST for any CallExpression 
 * invoking 'fetch'. Direct calls to global fetch are considered a violation of the 
 * "injectable service layer" requirement.
 */
test('test_component_lacks_direct_fetch_coupling', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/sales/kitchen/products/page.tsx'
  );

  const sourceFile = ts.createSourceFile(
    'page.tsx',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const fetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpressions like fetch(...)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      
      // Detect 'fetch' (as an identifier) or 'window.fetch'
      if (ts.isIdentifier(expression) && expression.text === 'fetch') {
        fetchCalls.push('fetch');
      } else if (
        ts.isPropertyAccessExpression(expression) &&
        ts.isIdentifier(expression.expression) &&
        expression.expression.text === 'window' &&
        expression.name.text === 'fetch'
      ) {
        fetchCalls.push('window.fetch');
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that direct coupling to fetch should be absent.
  // If the array is not empty, the component is still coupled to global fetch.
  expect(
    fetchCalls,
    `Component contains direct calls to global 'fetch': ${fetchCalls.join(', ')}. 
     Refactor to use an injected service layer via props or Context.`
  ).toHaveLength(0);
});
