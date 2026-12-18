import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of component testability via dependency isolation.
 * The component must avoid hardcoded global 'fetch' usage within its event handlers
 * to ensure that service dependencies can be mocked/injected.
 * 
 * Strategy: Analyze the AST of app/sales/kitchen/products/page.tsx for references
 * to the global 'fetch' identifier.
 */
test('test_component_avoids_global_fetch_dependency', () => {
  const componentPath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/sales/kitchen/products/page.tsx'
  );

  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile(componentPath, sourceCode, ts.ScriptTarget.Latest, true);

  const foundFetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for CallExpression nodes: fetch(...)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.escapedText === 'fetch') {
        // Confirm it's not a local variable or import (checking simple global scope usage)
        foundFetchCalls.push(node.getFullText().trim());
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If the component still contains direct calls to global 'fetch',
  // it implies the unwanted tight coupling to the network layer persists.
  // The test fails if 'fetch' is found, passing when the component uses
  // an injected service or abstraction.
  expect(
    foundFetchCalls,
    `Component contains hardcoded global 'fetch' calls which prevent test isolation: ${foundFetchCalls.join(', ')}`
  ).toHaveLength(0);
});
