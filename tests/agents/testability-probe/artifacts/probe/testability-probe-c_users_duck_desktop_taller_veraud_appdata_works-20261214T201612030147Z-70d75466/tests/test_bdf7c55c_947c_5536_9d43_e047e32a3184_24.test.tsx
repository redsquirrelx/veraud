import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of clock control in transformation services.
 * The `executeTransformation` and `registerTransformation` functions historically
 * utilized `new Date()` directly, preventing deterministic testing of transaction dates.
 * 
 * This test enforces that `new Date()` is absent from the target file, 
 * signaling the refactoring to a clock provider or parameter-injected strategy.
 */
test('test_no_hardcoded_date_in_transformation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'lib/services/purchases/transformation.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('transformation.ts', sourceCode, ts.ScriptTarget.Latest, true);

  const foundNewDate = findNewDateExpressions(sourceFile);

  // Oracle: The test fails if 'new Date()' is found, as the requirement is to 
  // eliminate hardcoded global clock dependencies.
  expect(foundNewDate, 'Detected hardcoded `new Date()` usage. Refactor to use a clock provider or inject date as a parameter.').toBe(false);
});

function findNewDateExpressions(node: ts.Node): boolean {
  let found = false;

  function visit(n: ts.Node) {
    if (ts.isNewExpression(n)) {
      const expression = n.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        found = true;
      }
    }
    if (!found) {
      ts.forEachChild(n, visit);
    }
  }

  visit(node);
  return found;
}
