import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: Check for non-deterministic date initialization in module-level functions.
 * The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' instantiate 'new Date()' 
 * internally, which couples the module to the system clock and prevents test time-control.
 */
test('test_no_direct_date_instantiation_in_module_scope', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('page.tsx', content, ts.ScriptTarget.Latest, true);

  const targetFunctionNames = ['todayIso', 'startOfYearIso', 'startOfMonthIso'];
  const violations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name && targetFunctionNames.includes(node.name.text)) {
      // Look for 'new Date()' inside the function body
      let foundNewDate = false;
      function findNewDate(child: ts.Node) {
        if (ts.isNewExpression(child) && ts.isIdentifier(child.expression) && child.expression.text === 'Date') {
          foundNewDate = true;
        }
        ts.forEachChild(child, findNewDate);
      }
      ts.forEachChild(node, findNewDate);
      if (foundNewDate) {
        violations.push(node.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: If these functions exist and are still creating dates directly, 
  // the design flaw persists.
  expect(violations, `Found direct 'new Date()' usage in module-level initializers: ${violations.join(', ')}`)
    .toHaveLength(0);
});
