import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification: test_no_ambient_clock_in_accounting_periods
 * 
 * Scans app/api/accounting-periods/route.ts for the anti-pattern:
 * `new Date().getFullYear()`
 * 
 * This hardcoded ambient clock dependency makes the GET route non-deterministic
 * in testing environments. The assertion fails if the pattern is found.
 */
test('test_no_ambient_clock_in_accounting_periods', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/api/accounting-periods/route.ts'
  );

  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    'route.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true
  );

  let foundAmbientClock = false;

  function visit(node: ts.Node) {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const init = node.initializer;
      // Look for: new Date().getFullYear()
      if (
        ts.isCallExpression(init) &&
        ts.isPropertyAccessExpression(init.expression) &&
        init.expression.name.getText() === 'getFullYear' &&
        ts.isNewExpression(init.expression.expression) &&
        ts.isIdentifier(init.expression.expression.expression) &&
        init.expression.expression.expression.getText() === 'Date'
      ) {
        foundAmbientClock = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The assertion MUST fail if the code depends directly on the system clock.
  // Passing indicates the removal of the hardcoded dependency.
  expect(foundAmbientClock, 'Detected hardcoded "new Date().getFullYear()" in GET route.').toBe(false);
});
