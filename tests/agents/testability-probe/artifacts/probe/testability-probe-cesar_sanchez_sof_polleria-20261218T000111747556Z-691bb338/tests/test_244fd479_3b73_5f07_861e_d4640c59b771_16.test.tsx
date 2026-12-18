import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Finding: 244fd479-3b73-5f07-861e-d4640c59b771
 * Oracle: The component directly consumes global 'fetch' to handle domain operations (save/load).
 * A decoupled component should accept a dependency-injected service interface, 
 * eliminating direct usage of the global 'fetch' inside component methods.
 */
test('test_component_lacks_injected_service_dependency', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/sales/kitchen/products/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const fetchCalls: string[] = [];

  function visit(node: ts.Node) {
    // Detect calls to global 'fetch'
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fetch') {
      const parentName = getParentFunctionName(node);
      fetchCalls.push(parentName || 'unknown_scope');
    }
    ts.forEachChild(node, visit);
  }

  function getParentFunctionName(node: ts.Node): string | null {
    let parent = node.parent;
    while (parent) {
      if (ts.isFunctionDeclaration(parent) || ts.isArrowFunction(parent) || ts.isFunctionExpression(parent)) {
        if (ts.isVariableDeclaration(parent.parent) && ts.isIdentifier(parent.parent.name)) {
          return parent.parent.name.text;
        }
      }
      parent = parent.parent;
    }
    return null;
  }

  visit(sourceFile);

  // Assertion: If these methods still contain direct calls to global 'fetch', the component
  // is still coupled to the network boundary and requires refactoring to accept an injected service.
  const violatingScopes = fetchCalls.filter(scope => 
    ['loadData', 'handleSaveProduct', 'handleToggleProductStatus', 'handleConfirmDeactivate'].includes(scope)
  );

  expect(violatingScopes, `Component contains hardcoded 'fetch' calls in: ${violatingScopes.join(', ')}. ` +
    `Expected component to use a dependency-injected service instead of global fetch.`).toHaveLength(0);
});
