import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Probe: test_no_ambient_date_instantiation
 * 
 * Verifies that the CashFlowStatementPage avoids direct ambient instantiation of 'new Date()' 
 * for state initialization. Ambient dependencies on the system clock prevent deterministic 
 * component testing.
 * 
 * The oracle fails if it detects direct 'new Date()' calls within top-level functions
 * used as state initializers.
 */
test('test_no_ambient_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('page.tsx', sourceCode, ts.ScriptTarget.Latest, true);

  const foundAmbientDateCalls: string[] = [];

  function visit(node: ts.Node) {
    // Look for 'new Date()' expressions
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // Confirm it's inside a function likely to be a state initializer
        let parent = node.parent;
        while (parent) {
          if (ts.isFunctionDeclaration(parent)) {
            const name = parent.name?.text;
            if (name && ['todayIso', 'startOfYearIso', 'startOfMonthIso'].includes(name)) {
              foundAmbientDateCalls.push(name);
            }
          }
          parent = parent.parent;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assert that no ambient date instantiation is found in the target initializers
  // A failure here indicates the component still relies on the system clock globally.
  expect(foundAmbientDateCalls, `Detected ambient new Date() in: ${foundAmbientDateCalls.join(', ')}`).toHaveLength(0);
});
