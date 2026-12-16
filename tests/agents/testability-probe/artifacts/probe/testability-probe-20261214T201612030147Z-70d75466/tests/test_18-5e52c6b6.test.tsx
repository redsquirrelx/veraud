import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier: Detects hardcoded 'new Date()' instantiation in app/api/accounting-periods/route.ts.
 * The presence of direct 'new Date()' usage suggests a lack of DI for time-dependent logic.
 * The test fails if 'new Date()' is found, asserting that the component should use an injected 
 * or configurable time source instead of the ambient global clock.
 */
test('test_uncontrolled_date_instantiation', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasUncontrolledDate = false;

  function visit(node: ts.Node) {
    // Check for 'new Date()' expression
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // If it is 'new Date()', we flag it as an uncontrolled usage.
        // We assume legitimate usage patterns (like passing an injected date)
        // should involve a utility or a specific provider.
        hasUncontrolledDate = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is that NO uncontrolled 'new Date()' should exist.
  // This test expects the code to be clean of ambient global Date instantiations.
  expect(hasUncontrolledDate, 'Found uncontrolled new Date() instantiation in route.ts. Refactor to use an injected time source.').toBe(false);
});
