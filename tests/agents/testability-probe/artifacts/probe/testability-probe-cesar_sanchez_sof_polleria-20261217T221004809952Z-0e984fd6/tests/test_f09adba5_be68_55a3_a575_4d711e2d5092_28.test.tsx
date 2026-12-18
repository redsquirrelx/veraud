import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of direct fetch calls in AccountingPeriodsPage.
 * 
 * The component 'app/accounting/(records)/periods/page.tsx' currently uses 
 * global 'fetch' directly within its scope, which tightly couples the UI to the 
 * network layer. This test ensures the component does not contain raw 'fetch' 
 * calls by analyzing the AST.
 */
test('test_no_direct_network_fetch_in_component', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let fetchCount = 0;

  function visit(node: ts.Node) {
    // Look for CallExpression involving 'fetch'
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.getText() === 'fetch') {
        fetchCount++;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that hardcoded 'fetch' calls are absent.
  // Currently, the subject component contains 2 calls (fetchPeriods and handleCreate).
  // This test will FAIL until those are replaced with an injectable service.
  expect(fetchCount, `Found ${fetchCount} direct 'fetch' call(s). Expected 0. The component must inject a data service.`).toBe(0);
});
