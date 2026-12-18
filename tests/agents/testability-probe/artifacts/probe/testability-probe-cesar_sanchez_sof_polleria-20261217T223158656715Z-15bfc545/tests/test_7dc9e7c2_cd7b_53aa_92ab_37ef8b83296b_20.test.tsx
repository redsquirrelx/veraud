import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of the hardcoded system clock dependency.
 * 
 * The component `AccountingPeriodsPage` uses `new Date()` within the function body
 * to initialize fiscal month/year state. This couples the UI to the current execution
 * time, preventing deterministic testing of different periods.
 * 
 * The oracle scans the source AST for 'new Date()' constructors that are not 
 * contained within an abstraction/hook, flagging direct usage.
 */
test('test_accounting_page_avoids_direct_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/(records)/periods/page.tsx');
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);

  let directDateUsageCount = 0;

  function visit(node: ts.Node) {
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'Date') {
      // Check if this 'new Date()' is the one specifically initializing the state 
      // variable (e.g., const now = new Date()).
      // We look for direct instantiation outside of custom hook or clock provider.
      directDateUsageCount++;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that the identified hardcoded dependency is absent.
  // The current component has 'const now = new Date()', so this test
  // will fail until the component is refactored to use a clock provider or injection.
  expect(
    directDateUsageCount,
    'Component still contains direct "new Date()" calls. Refactor to use a clock provider/prop.'
  ).toBe(0);
});
