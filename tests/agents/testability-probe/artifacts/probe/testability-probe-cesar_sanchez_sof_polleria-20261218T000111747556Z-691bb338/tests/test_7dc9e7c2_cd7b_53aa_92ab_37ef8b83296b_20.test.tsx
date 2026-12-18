import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: Detects direct instantiation of `new Date()` within the target component.
 * Direct use of the global Date constructor binds the component to the system clock,
 * preventing deterministic testing of time-based features.
 * 
 * We use the TypeScript Compiler API to perform AST analysis to identify 'new Date()' 
 * expressions.
 */
test('test_no_ambient_date_instantiation_2', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');

  const componentPath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  const sourceCode = fs.readFileSync(componentPath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  let dateInstantiationCount = 0;

  function visit(node: ts.Node) {
    // Check for 'new Date()' calls
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.escapedText === 'Date') {
        dateInstantiationCount++;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: Pass if no 'new Date()' is found.
  // The presence of this call violates the testability of the component's state initialization.
  expect(dateInstantiationCount, `Found ${dateInstantiationCount} occurrences of 'new Date()'. Please use a clock provider or inject the date as a prop.`).toBe(0);
});
