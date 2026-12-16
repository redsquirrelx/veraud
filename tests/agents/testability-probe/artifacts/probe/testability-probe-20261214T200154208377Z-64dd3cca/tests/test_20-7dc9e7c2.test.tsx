import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verification: Detects hardcoded "new Date()" usage within the component body.
 * The component app/accounting/(records)/periods/page.tsx directly invokes 
 * 'new Date()' to derive fiscal state, violating testability by binding 
 * state to the real-time execution environment.
 */
test('test_accounting_page_time_dependency', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let foundHardcodedDate = false;

  function visit(node: ts.Node) {
    // Look for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // Confirm it's inside the component function
        const parent = node.getSourceFile();
        foundHardcodedDate = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // If foundHardcodedDate is true, the condition persists.
  // The assertion must FAIL when the condition exists.
  expect(
    foundHardcodedDate, 
    'The component should not initialize state using hardcoded new Date(). ' +
    'Refactor to use a clock provider or inject current time as a prop.'
  ).toBe(false);
});
