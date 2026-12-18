import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification of testability for app/api/realtime/route.ts.
 * The handler 'GET' contains a 'ReadableStream' with 'start' method.
 * We scan for ambient usage of 'new Date()' or 'Date.now()' within the
 * 'start' method scope to ensure dependency injection of time is implemented.
 */
test('test_no_ambient_date_usage', () => {
  const filePath = path.join(process.env.TALLERCITO_REPO_ROOT!, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let hasAmbientUsage = false;

  function visit(node: ts.Node) {
    // Look for the start method definition
    if (ts.isMethodDeclaration(node) && node.name.getText() === 'start') {
      const startBody = node.body;
      if (startBody) {
        // Traverse the start body for any global Date calls
        const search = (n: ts.Node) => {
          if (ts.isNewExpression(n) && n.expression.getText() === 'Date') {
            hasAmbientUsage = true;
          }
          if (ts.isCallExpression(n) && n.expression.getText() === 'Date.now') {
            hasAmbientUsage = true;
          }
          ts.forEachChild(n, search);
        };
        search(startBody);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Assertion: If ambient usage is found, the test fails.
  // This expects the developer to refactor the logic to accept a clock provider 
  // (e.g., from a context or parameter) rather than reaching into the global scope.
  expect(hasAmbientUsage, 'Detected ambient Date/Date.now() usage inside ReadableStream start. Please inject a clock provider.').toBe(false);
});
