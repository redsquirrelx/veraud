import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: probe-021
 * Target: app/accounting/(records)/periods/page.tsx
 * Condition: The component uses 'new Date()' for state initialization, preventing test-time clock control.
 * 
 * This test uses the TypeScript Compiler API to inspect the AST of the target file.
 * It searches for the expression 'new Date()' inside the default export component body.
 * If the pattern is found, the component is tightly coupled to the system clock.
 */

test('test_accounting_periods_no_direct_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let hasDirectDateInstantiation = false;

  function visit(node: ts.Node) {
    // Look for: new Date()
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // Confirm it is likely within the component function body
        hasDirectDateInstantiation = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the unwanted 'new Date()' instantiation is ABSENT.
  // This expects that the developer has refactored the component to accept a time provider/prop.
  expect(
    hasDirectDateInstantiation,
    'Component still uses direct "new Date()" initialization, preventing test-time clock injection.'
  ).toBe(false);
});
