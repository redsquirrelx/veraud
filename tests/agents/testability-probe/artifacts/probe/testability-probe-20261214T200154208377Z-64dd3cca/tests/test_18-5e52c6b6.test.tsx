import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Detects hardcoded system clock access in accounting-periods/route.ts.
 * The unwanted pattern 'new Date().getFullYear()' prevents deterministic temporal testing.
 * This test fails if the expression is present, forcing the code to use an injected 
 * or configurable year provider.
 */
test('test_accounting_periods_no_direct_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  function findDirectDateUsage(node: ts.Node): boolean {
    // Look for expression: new Date().getFullYear()
    if (ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.getText() === 'getFullYear' &&
        ts.isNewExpression(node.expression.expression) &&
        ts.isIdentifier(node.expression.expression.expression) &&
        node.expression.expression.expression.getText() === 'Date') {
      return true;
    }
    return node.getChildren().some(findDirectDateUsage);
  }

  const hasViolation = findDirectDateUsage(sourceFile);

  // Oracle: Pass only if the problematic pattern is ABSENT.
  // If the developer has refactored to use a dependency or parameter, this will pass.
  expect(hasViolation, 'Found hardcoded "new Date().getFullYear()" usage. Please refactor to inject current year or use a temporal dependency.').toBe(false);
});
