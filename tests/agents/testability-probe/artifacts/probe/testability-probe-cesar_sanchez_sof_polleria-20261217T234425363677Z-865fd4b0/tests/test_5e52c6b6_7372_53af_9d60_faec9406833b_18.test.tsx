import { test, expect } from 'vitest';
import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Verifies that the GET handler in app/api/accounting-periods/route.ts
 * does not instantiate 'new Date()' for business logic, as this creates an
 * uncontrolled dependency on the system clock.
 * 
 * The baseline violation is: 'const year = yearParam ? Number(yearParam) : new Date().getFullYear();'
 */
test('test_no_ambient_date_in_get_handler', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/accounting-periods/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let getFunctionBody: ts.Block | undefined;

  // Locate the GET function
  function visit(node: ts.Node) {
    if (ts.isFunctionDeclaration(node) && node.name?.getText() === 'GET') {
      getFunctionBody = node.body;
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);

  if (!getFunctionBody) {
    throw new Error('GET handler not found in route.ts');
  }

  // Scan the GET body for "new Date()" usage
  let foundAmbientDate = false;

  function findDateUsage(node: ts.Node) {
    if (ts.isNewExpression(node)) {
      const expression = node.expression;
      if (ts.isIdentifier(expression) && expression.getText() === 'Date') {
        foundAmbientDate = true;
      }
    }
    ts.forEachChild(node, findDateUsage);
  }

  findDateUsage(getFunctionBody);

  // Assertion: The unwanted condition must be ABSENT.
  // Fails if 'new Date()' is found, passes if the code has been refactored
  // to inject a clock or provide a date provider.
  expect(foundAmbientDate, 'Found direct usage of "new Date()" in GET handler. Please inject a clock service instead.').toBe(false);
});
