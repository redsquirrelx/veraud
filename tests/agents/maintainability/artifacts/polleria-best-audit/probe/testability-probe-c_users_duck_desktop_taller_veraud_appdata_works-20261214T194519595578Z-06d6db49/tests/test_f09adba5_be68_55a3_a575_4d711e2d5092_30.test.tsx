import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the accounting periods page does not use hard-coded global 'fetch' 
 * calls. This promotes testability by requiring network interactions to be 
 * delegated to an injectable service/client.
 */
test('test_component_does_not_use_direct_fetch', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let directFetchFound = false;

  function visit(node: ts.Node) {
    // Detect expressions like fetch(...)
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fetch') {
      directFetchFound = true;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that hard-coded 'fetch' is absent.
  // This fails when direct 'fetch' is found in the AST.
  expect(directFetchFound, 'Component contains direct call to global fetch() which should be extracted to a service').toBe(false);
});
