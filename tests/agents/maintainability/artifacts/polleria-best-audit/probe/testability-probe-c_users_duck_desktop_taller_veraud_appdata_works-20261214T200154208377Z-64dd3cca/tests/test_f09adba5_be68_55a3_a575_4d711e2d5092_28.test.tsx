import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability: 
 * Ensures that AccountingPeriodsPage does not contain hard-coded 'fetch' calls
 * which prevent dependency injection.
 * 
 * Strategy: AST traversal to find direct calls to the global 'fetch' identifier.
 */
test('test_no_hardcoded_fetch_in_accounting_periods', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let hasHardcodedFetch = false;

  function visit(node: ts.Node) {
    // Look for CallExpressions (function calls)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      // Detect global 'fetch(...)' calls
      if (ts.isIdentifier(expression) && expression.escapedText === 'fetch') {
        hasHardcodedFetch = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if hard-coded fetch is found (the unwanted condition).
  // Passes when the component is refactored to use an injected service/repository.
  expect(hasHardcodedFetch, 'Found hardcoded global fetch() calls. Please extract network logic to a service/repository.').toBe(false);
});
