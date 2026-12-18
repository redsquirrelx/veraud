import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier: probe-030
 * Ensures AccountingPeriodsPage does not contain hard-coded 'fetch' calls.
 * 
 * The hard-coded 'fetch' usage prevents easy dependency substitution for tests.
 * This verifier parses the component file as an AST and checks if any 
 * 'fetch' call expression exists within the component's scope.
 */

test('test_accounting_periods_page_no_direct_fetch', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  if (!fs.existsSync(componentPath)) {
    throw new Error('OBSOLETE_VERIFIER: Component file not found at expected path');
  }

  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectFetch = false;

  function visit(node: ts.Node) {
    // Look for CallExpression targeting an identifier named 'fetch'
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.escapedText === 'fetch') {
        // Confirm it is not a property access (like window.fetch, though that is also global)
        // Check if it is within the component scope. 
        // This is a simple heuristic: if it's inside the file, it's considered hard-coded
        // because it is not an imported service.
        hasDirectFetch = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The condition is HEALTHY when no direct 'fetch' is found.
  // FAIL if the unwanted pattern persists.
  expect(hasDirectFetch, 'Component contains direct "fetch" calls, hindering testability. Please inject a service instead.').toBe(false);
});
