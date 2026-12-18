import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of Hard-coded Network Dependency
 * 
 * The AccountingPeriodsPage should not perform network requests directly via global fetch
 * to /api/accounting-periods. This prevents effective dependency injection and unit testing.
 * 
 * This test uses the TypeScript Compiler API to inspect the AST for global 'fetch' calls 
 * combined with the specific hardcoded path.
 */
test('test_accounting_periods_page_has_no_hardcoded_fetch', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const source = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true);

  let hasHardcodedFetch = false;

  function visit(node: ts.Node) {
    // Look for CallExpressions: fetch(...)
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'fetch') {
      const firstArg = node.arguments[0];
      // Check if the argument is a string literal containing the API path
      if (firstArg && ts.isStringLiteral(firstArg) && firstArg.text.includes('/api/accounting-periods')) {
        hasHardcodedFetch = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If hardcoded fetch exists, the component fails the testability criterion.
  // The assertion passes when no such hardcoded dependency is found.
  expect(hasHardcodedFetch, 'Found hard-coded global fetch call to /api/accounting-periods in AccountingPeriodsPage').toBe(false);
});
