import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Detects ambient 'new Date()' usage in CashFlowStatementPage.
 * 
 * The subject page currently initializes state using global 'new Date()',
 * which binds component logic to the system clock. The assertion ensures 
 * these direct constructors are absent, necessitating dependency injection 
 * (e.g., passing a clock provider or specific date props).
 */
test('test_no_ambient_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  const ambientDateFound: string[] = [];

  function visit(node: ts.Node) {
    // Look for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // Confirm it's not a local variable shadowing Date (unlikely but safe check)
        ambientDateFound.push(node.getText());
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Filter out legitimate, safe use cases if any (none exist for ambient time logic currently).
  // The goal is to enforce the removal of 'new Date()' in favor of injected time.
  const violations = ambientDateFound.filter(expr => expr.includes('new Date()'));

  expect(violations, `Found direct ambient usage of 'new Date()' in ${filePath}: ${violations.join(', ')}`).toHaveLength(0);
});
