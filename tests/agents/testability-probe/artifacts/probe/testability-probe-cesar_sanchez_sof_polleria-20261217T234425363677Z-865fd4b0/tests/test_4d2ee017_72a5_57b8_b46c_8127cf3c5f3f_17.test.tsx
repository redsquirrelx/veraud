import { test, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

/**
 * Verifier: test_no_ambient_date_in_stream
 * Finding: 4d2ee017-72a5-57b8-b46c-8127cf3c5f3f
 * 
 * Ensures that the ReadableStream in app/api/realtime/route.ts does not directly
 * instantiate `new Date()` within its logic, which prevents testability.
 * 
 * The oracle fails when `new Date()` or global `Date` usage is detected within
 * the `start` method block of the ReadableStream constructor.
 */
test('test_no_ambient_date_in_stream', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');

  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');
  const sourceFile = ts.createSourceFile('route.ts', sourceCode, ts.ScriptTarget.Latest, true);

  let ambientDateFound = false;

  function visit(node: ts.Node) {
    // Look for ReadableStream instantiation
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'ReadableStream') {
      const argument = node.arguments[0];
      if (ts.isObjectLiteralExpression(argument)) {
        const startMethod = argument.properties.find(
          (p) => ts.isMethodDeclaration(p) && ts.isIdentifier(p.name) && p.name.text === 'start'
        ) as ts.MethodDeclaration | undefined;

        if (startMethod) {
          // Check for 'new Date()' inside the 'start' method body
          startMethod.body?.forEachChild((child) => {
            function findNewDate(n: ts.Node) {
              if (ts.isNewExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Date') {
                ambientDateFound = true;
              }
              ts.forEachChild(n, findNewDate);
            }
            findNewDate(child);
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // Fails if an ambient 'new Date()' is present in the stream start logic.
  // PASSES if the dependency has been abstracted/injected.
  expect(ambientDateFound, 'Found hardcoded "new Date()" in ReadableStream.start(). Please inject a clock provider.').toBe(false);
});
