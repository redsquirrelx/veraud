import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that 'setTimeout' is not used inside 'useEffect' in the specified component.
 * The use of 'setTimeout' for async orchestration in useEffect blocks deterministic
 * testing by binding the component to the system clock.
 */
test('test_no_uncontrolled_set_timeout', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);

  let hasSetTimeoutInUseEffect = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const effectBody = node.arguments[0];
      if (effectBody && (ts.isArrowFunction(effectBody) || ts.isFunctionExpression(effectBody))) {
        // Look for setTimeout call inside the body
        const findSetTimeout = (n: ts.Node) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'setTimeout') {
            hasSetTimeoutInUseEffect = true;
          }
          ts.forEachChild(n, findSetTimeout);
        };
        findSetTimeout(effectBody.body);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting the absence of the pattern (PASS if found = false)
  // This fails when the prohibited pattern is detected, identifying the debt.
  expect(hasSetTimeoutInUseEffect, 'Detected direct usage of setTimeout inside useEffect in CashFlowStatementPage').toBe(false);
});
