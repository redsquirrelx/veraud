import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: 1139f919-9efe-59e3-b65b-e5dc975ac79f
 * 
 * Condition: The component uses `setTimeout` inside `useEffect` without an injection seam.
 * 
 * Strategy: Analyze the AST of the target component to ensure that no `setTimeout`
 * calls are present within `useEffect` hooks, enforcing the requirement that scheduling
 * must be controllable or replaced by direct execution.
 */

test('test_no_hardcoded_timeout', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const componentPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let timeoutFoundInUseEffect = false;

  function visit(node: ts.Node) {
    // Detect useEffect calls
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const effectCallback = node.arguments[0];
      
      if (effectCallback) {
        // Recursively look for setTimeout within the useEffect callback body
        const findSetTimeout = (n: ts.Node) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'setTimeout') {
            timeoutFoundInUseEffect = true;
          }
          ts.forEachChild(n, findSetTimeout);
        };
        findSetTimeout(effectCallback);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: The oracle asserts the HEALTHY state (absence of hardcoded setTimeout).
  // If the logic contains a hardcoded setTimeout in a useEffect, the test fails.
  expect(
    timeoutFoundInUseEffect, 
    'Found hardcoded setTimeout within useEffect in cash-flow/page.tsx. Please refactor to inject a scheduler or remove unnecessary timing.'
  ).toBe(false);
});
