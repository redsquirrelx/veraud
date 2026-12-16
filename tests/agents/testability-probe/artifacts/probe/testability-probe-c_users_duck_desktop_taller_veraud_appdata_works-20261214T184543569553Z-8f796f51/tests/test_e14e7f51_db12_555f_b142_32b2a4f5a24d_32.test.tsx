import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifier for finding e14e7f51-db12-555f-b142-32b2a4f5a24d
 * The goal is to ensure that module-level functions `todayIso`, `startOfYearIso`, 
 * and `startOfMonthIso` do not contain direct calls to `new Date()` at the module level.
 */
test('test_no_direct_date_initializers', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: Missing TALLERCITO_REPO_ROOT');
  }

  const filePath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'page.tsx',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const targetFunctionNames = ['todayIso', 'startOfYearIso', 'startOfMonthIso'];
  const violations: string[] = [];

  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name && targetFunctionNames.includes(node.name.text)) {
      // Look for NewExpression of 'Date' inside the function body
      const body = node.body;
      if (body) {
        let foundNewDate = false;
        function findNewDate(child: ts.Node) {
          if (
            ts.isNewExpression(child) &&
            ts.isIdentifier(child.expression) &&
            child.expression.text === 'Date'
          ) {
            foundNewDate = true;
          }
          ts.forEachChild(child, findNewDate);
        }
        findNewDate(body);
        if (foundNewDate) {
          violations.push(node.name.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Asserting that no violations are found (Healthy state)
  // If violations exist, this test will FAIL, satisfying the oracle requirement.
  expect(violations, `Found forbidden 'new Date()' usage in: ${violations.join(', ')}`).toEqual([]);
});
