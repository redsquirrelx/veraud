import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Verifier: Detects usage of ambient 'new Date().getFullYear()' 
 * in 'app/api/accounting-periods/route.ts'.
 * 
 * The unwanted condition is the static hardcoded access to the global clock.
 * The test passes when this logic is abstracted behind a service or provider,
 * meaning no direct 'new Date()' constructor instantiation is present 
 * in the critical logic path.
 */
test('test_no_ambient_clock_in_route', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasAmbientClock = false;

  function visit(node: ts.Node) {
    // Look for: new Date().getFullYear()
    // Specifically looking for: NewExpression -> CallExpression (property access)
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      if (
        ts.isPropertyAccessExpression(expression) &&
        expression.name.text === 'getFullYear' &&
        ts.isNewExpression(expression.expression) &&
        ts.isIdentifier(expression.expression.expression) &&
        expression.expression.expression.text === 'Date'
      ) {
        hasAmbientClock = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if ambient clock usage is detected. 
  // Passes when the dependency is removed or abstracted.
  expect(hasAmbientClock, 'Ambient clock dependency detected (new Date().getFullYear()). Please inject a time provider.').toBe(false);
});
