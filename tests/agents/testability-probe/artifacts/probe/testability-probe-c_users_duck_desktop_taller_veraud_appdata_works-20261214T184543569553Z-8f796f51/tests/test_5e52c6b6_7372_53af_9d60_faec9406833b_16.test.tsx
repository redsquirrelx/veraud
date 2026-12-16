import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that app/api/accounting-periods/route.ts does not contain hardcoded references
 * to 'new Date().getFullYear()', which prevents temporal control in tests.
 *
 * The oracle fails if the AST traversal identifies a direct call to the global 'Date'
 * constructor used within a member access expression for 'getFullYear'.
 */
test('test_no_uncontrolled_system_date_usage', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let hasUncontrolledDate = false;

  function visit(node: ts.Node) {
    // Look for: new Date().getFullYear()
    // AST Structure: PropertyAccessExpression (.getFullYear) -> Left: NewExpression (new Date())
    if (ts.isPropertyAccessExpression(node) && node.name.text === 'getFullYear') {
      const left = node.expression;
      if (ts.isCallExpression(left) && ts.isNewExpression(left.expression)) {
        const expression = left.expression.expression;
        if (ts.isIdentifier(expression) && expression.text === 'Date') {
          hasUncontrolledDate = true;
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Oracle: If hasUncontrolledDate is true, the unwanted condition persists (FAIL).
  // The test passes only when the global Date constructor usage is absent/replaced.
  expect(hasUncontrolledDate, 'Found uncontrolled system date usage: new Date().getFullYear() detected in route.ts').toBe(false);
});
