import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifier: test_no_direct_date_instantiation_2
 * Checks that helper functions like `todayIso`, `startOfYearIso`, and `startOfMonthIso`
 * in `app/accounting/reports/cash-flow/page.tsx` do not directly call `new Date()`
 * which causes non-deterministic initialization and couples code to system time.
 */
test('test_no_direct_date_instantiation_2', () => {
  const targetPath = path.join(
    process.env.TALLERCITO_REPO_ROOT || '',
    'app/accounting/reports/cash-flow/page.tsx'
  );

  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found: ${targetPath}`);
  }

  const sourceFile = ts.createSourceFile(
    targetPath,
    fs.readFileSync(targetPath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const violatingFunctions = new Set(['todayIso', 'startOfYearIso', 'startOfMonthIso']);
  const violations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name && violatingFunctions.has(node.name.text)) {
      let foundNewDate = false;

      function checkDateInst(n: ts.Node) {
        if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Date') {
          foundNewDate = true;
        }
        ts.forEachChild(n, checkDateInst);
      }

      ts.forEachChild(node, checkDateInst);

      if (foundNewDate) {
        violations.push(node.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that NO direct Date instantiations exist in these functions.
  // Fails if the anti-pattern persists.
  expect(violations, `Functions found with hardcoded 'new Date()' dependencies: ${violations.join(', ')}`).toHaveLength(0);
});
