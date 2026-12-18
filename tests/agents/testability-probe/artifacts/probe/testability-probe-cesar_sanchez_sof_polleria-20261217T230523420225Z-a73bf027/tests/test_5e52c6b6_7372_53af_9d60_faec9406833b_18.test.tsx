import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verification of uncontrolled Date usage in accounting-periods route.
 * 
 * The accounting-periods route uses `new Date().getFullYear()` to determine the default 
 * year for queries, creating a hard dependency on the system clock that prevents 
 * deterministic testing.
 * 
 * This test uses the TypeScript Compiler API to inspect the AST of the target 
 * source file and asserts that 'new Date()' is absent from the logic.
 */
test('test_detects_uncontrolled_date_instantiation', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const filePath = path.join(repoRoot, 'app/api/accounting-periods/route.ts');
  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: File not found at ${filePath}`);
  }

  const source = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', source, ts.ScriptTarget.Latest, true);

  let uncontrolledDateFound = false;

  function visit(node: ts.Node) {
    // Look for NewExpression: 'new Date()'
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.text === 'Date') {
        // We look for patterns where it is used for business logic, 
        // specifically targeting the reported getFullYear() usage.
        // If the code is updated to use a provider, this pattern should be gone.
        uncontrolledDateFound = true;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that the uncontrolled 'new Date()' is absent.
  // This fails when the violation exists (the code is still hardcoding the date).
  // It passes once the component is refactored to use an injected provider/param.
  expect(uncontrolledDateFound, 'Found uncontrolled instantiation of "new Date()" in accounting-periods/route.ts').toBe(false);
});
