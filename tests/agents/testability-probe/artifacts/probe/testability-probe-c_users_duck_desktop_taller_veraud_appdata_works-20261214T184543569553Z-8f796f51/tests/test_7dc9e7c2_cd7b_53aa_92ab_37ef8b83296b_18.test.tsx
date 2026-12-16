import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verifies that the accounting periods page does not directly instantiate 'new Date()'.
 * Direct instantiation of the system clock prevents deterministic testing of 
 * fiscal period initialization.
 */
test('test_no_direct_new_date_instantiation', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/accounting/(records)/periods/page.tsx'
  );

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'page.tsx',
    content,
    ts.ScriptTarget.Latest,
    true
  );

  let hasDirectDateInstantiation = false;

  function visit(node: ts.Node) {
    // Look for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      if (ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
        hasDirectDateInstantiation = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the unwanted condition (direct new Date()) is ABSENT.
  // If true, the code is healthy regarding this specific testability requirement.
  expect(
    hasDirectDateInstantiation,
    'Component must not instantiate "new Date()" directly; inject a clock provider instead.'
  ).toBe(false);
});
