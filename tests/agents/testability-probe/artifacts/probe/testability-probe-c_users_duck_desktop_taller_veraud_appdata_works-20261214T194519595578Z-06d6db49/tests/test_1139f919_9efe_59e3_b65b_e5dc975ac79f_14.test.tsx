import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of the uncontrolled `setTimeout` finding.
 * The oracle scans the component's AST for `setTimeout` calls within `useEffect`
 * to detect ambient/non-injectable timer dependencies.
 */
test('test_uncontrolled_set_timeout', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: Subject not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);

  let foundUncontrolledTimer = false;

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      // Look for setTimeout inside the useEffect callback
      const effectCallback = node.arguments[0];
      if (effectCallback && (ts.isArrowFunction(effectCallback) || ts.isFunctionExpression(effectCallback))) {
        
        function findSetTimeout(n: ts.Node) {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'setTimeout') {
            foundUncontrolledTimer = true;
          }
          ts.forEachChild(n, findSetTimeout);
        }
        
        findSetTimeout(effectCallback);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The unwanted condition (direct ambient setTimeout in useEffect) 
  // must be ABSENT for the test to pass.
  expect(foundUncontrolledTimer, 'Component uses uncontrolled setTimeout within useEffect, preventing test-time timer manipulation.').toBe(false);
});
