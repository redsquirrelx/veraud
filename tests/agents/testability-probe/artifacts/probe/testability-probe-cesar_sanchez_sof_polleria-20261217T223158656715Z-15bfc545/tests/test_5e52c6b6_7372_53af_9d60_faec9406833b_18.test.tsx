import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier for finding 5e52c6b6-7372-53af-9d60-faec9406833b.
 * Checks that the GET handler in app/api/accounting-periods/route.ts
 * avoids direct instantiation of the system 'Date' object to derive
 * business defaults (year), which prevents dependency injection/mocking.
 */
test('test_no_direct_system_date_usage', () => {
  const filePath = path.join(
    process.env.TALLERCITO_REPO_ROOT!,
    'app/api/accounting-periods/route.ts'
  );

  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let foundViolation = false;

  function visit(node: ts.Node) {
    // Look for the specific variable declaration: 'const year = yearParam ? Number(yearParam) : new Date().getFullYear();'
    if (ts.isVariableDeclaration(node) && 
        node.name.getText() === 'year' &&
        node.initializer?.getText().includes('new Date().getFullYear()')) {
      foundViolation = true;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The oracle asserts that direct usage of 'new Date()' for business logic 
  // is absent. If it persists, this test fails.
  expect(foundViolation, 'GET handler should not use ambient new Date().getFullYear() for year derivation').toBe(false);
});
