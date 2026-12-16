import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of the 'test-controllability' constraint.
 * Analyzes the subject component to ensure that 'setTimeout' is not used directly in useEffect,
 * which prevents test-time scheduling control.
 * 
 * Fails if 'setTimeout' is found within a 'useEffect' hook.
 */
test('test_no_direct_set_timeout', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let foundDirectTimerInEffect = false;

  function visit(node: ts.Node) {
    // Look for useEffect calls
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const effectCallback = node.arguments[0];
      if (effectCallback && (ts.isArrowFunction(effectCallback) || ts.isFunctionExpression(effectCallback))) {
        
        // Traverse the effect body looking for 'setTimeout'
        const findSetTimeout = (n: ts.Node) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'setTimeout') {
            foundDirectTimerInEffect = true;
          }
          ts.forEachChild(n, findSetTimeout);
        };
        
        findSetTimeout(effectCallback.body);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that hardcoded 'setTimeout' is a violation of testability.
  // The oracle asserts that it must NOT exist in the useEffect scope.
  expect(foundDirectTimerInEffect, 'Found hardcoded setTimeout within useEffect in app/accounting/reports/cash-flow/page.tsx. Please refactor to use an injectable scheduler or testable hook.').toBe(false);
});
